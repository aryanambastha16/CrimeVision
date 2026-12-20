import os
import cv2
import time
import queue
import threading
import requests
import base64
import numpy as np

from datetime import datetime, timezone
from dotenv import load_dotenv
from insightface.app import FaceAnalysis
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
import uvicorn

# ==================================================
# CAMERA CONTROL SERVER
# ==================================================

control_app = FastAPI(title="CrimeVision Camera Control")

control_app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


# ==================================================
# ENVIRONMENT
# ==================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env.phone"), override=True)

WORKER_API_KEY = os.getenv("WORKER_API_KEY")
CAMERA_ID = os.getenv("CAMERA_ID")

if not WORKER_API_KEY or not CAMERA_ID:
    raise RuntimeError(
        "WORKER_API_KEY or CAMERA_ID missing in ai-worker/.env"
    )

CAMERA_ID = int(CAMERA_ID)


# ==================================================
# CONFIGURATION
# ==================================================

CAMERA_SOURCE = "http://10.54.254.191:5000/video"

DETECTION_SIZE = (320, 320)
DETECTION_INTERVAL = 3

API_URL = "https://crimevision-gymw.onrender.com/api/detections"
API_TIMEOUT = (3, 15)

FRAME_WIDTH = 640
FRAME_HEIGHT = 480

FACE_API_COOLDOWN = 2.0
TRACK_IOU_THRESHOLD = 0.30
MAX_TRACK_MISSES = 10

MAX_QUEUE_SIZE = 4  # Bound backlog to reduce stale detections


# ==================================================
# SHARED STATE
# ==================================================

request_queue = queue.Queue(maxsize=MAX_QUEUE_SIZE)

state_lock = threading.Lock()

track_results = {}
tracks = {}

next_track_id = 1
last_track_request = {}

stop_worker = threading.Event()
camera_enabled = threading.Event()
camera_enabled.set()  # Preserve current auto-start behaviour for now

frame_lock = threading.Lock()
latest_frame = None
camera_status = "starting"

# ==================================================
# CAMERA CONTROL ROUTES
# ==================================================

@control_app.get("/camera/status")
def get_camera_status():
    return {
        "camera_id": CAMERA_ID,
        "status": camera_status,
        "enabled": camera_enabled.is_set()
    }


@control_app.post("/camera/start")
def start_camera():
    camera_enabled.set()

    return {
        "success": True,
        "message": "Camera start requested",
        "camera_id": CAMERA_ID
    }


@control_app.post("/camera/stop")
def stop_camera():
    camera_enabled.clear()

    return {
        "success": True,
        "message": "Camera stop requested",
        "camera_id": CAMERA_ID
    }


def generate_frames():
    while not stop_worker.is_set():

        with frame_lock:
            frame = latest_frame

        if frame is None:
            time.sleep(0.1)
            continue

        success, buffer = cv2.imencode(".jpg", frame)

        if not success:
            time.sleep(0.05)
            continue

        yield (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n\r\n"
            + buffer.tobytes()
            + b"\r\n"
        )

        time.sleep(0.03)


@control_app.get("/camera/stream")
def camera_stream():
    return StreamingResponse(
        generate_frames(),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )


# ==================================================
# FACE TRACKING
# ==================================================

def calculate_iou(box1, box2):

    x1 = max(box1[0], box2[0])
    y1 = max(box1[1], box2[1])

    x2 = min(box1[2], box2[2])
    y2 = min(box1[3], box2[3])

    intersection = max(0, x2 - x1) * max(0, y2 - y1)

    area1 = max(0, box1[2] - box1[0]) * max(
        0, box1[3] - box1[1]
    )

    area2 = max(0, box2[2] - box2[0]) * max(
        0, box2[3] - box2[1]
    )

    union = area1 + area2 - intersection

    if union <= 0:
        return 0.0

    return intersection / union


def update_tracks(faces):

    global next_track_id

    current_time = time.time()

    detections = []

    for face in faces:

        bbox = np.asarray(face.bbox, dtype=np.float32)

        detections.append({
            "face": face,
            "bbox": bbox
        })

    with state_lock:

        used_track_ids = set()

        for detection in detections:

            best_track_id = None
            best_iou = 0.0

            for track_id, track in tracks.items():

                if track_id in used_track_ids:
                    continue

                score = calculate_iou(
                    detection["bbox"],
                    track["bbox"]
                )

                if score > best_iou:
                    best_iou = score
                    best_track_id = track_id

            if (
                best_track_id is not None
                and best_iou >= TRACK_IOU_THRESHOLD
            ):

                track_id = best_track_id

                tracks[track_id]["bbox"] = detection["bbox"]
                tracks[track_id]["misses"] = 0
                tracks[track_id]["last_seen"] = current_time

            else:

                track_id = next_track_id
                next_track_id += 1

                tracks[track_id] = {
                    "bbox": detection["bbox"],
                    "misses": 0,
                    "last_seen": current_time
                }

            used_track_ids.add(track_id)
            detection["track_id"] = track_id

        for track_id in list(tracks.keys()):

            if track_id not in used_track_ids:

                tracks[track_id]["misses"] += 1

                if tracks[track_id]["misses"] > MAX_TRACK_MISSES:

                    del tracks[track_id]

                    track_results.pop(track_id, None)
                    last_track_request.pop(track_id, None)

    return detections


# ==================================================
# BACKGROUND API WORKER
# ==================================================

def api_worker():
    session = requests.Session()

    while not stop_worker.is_set():
        try:
            task = request_queue.get(timeout=0.5)
        except queue.Empty:
            continue

        if task is None:
            request_queue.task_done()
            break

        track_id, embedding, frame, detected_at, enqueued_at = task
        queue_wait_ms = (time.perf_counter() - enqueued_at) * 1000

        try:
            # Skip queued detections if the camera was switched OFF.
            if not camera_enabled.is_set():
                continue

            success, buffer = cv2.imencode(
                ".jpg",
                frame,
                [cv2.IMWRITE_JPEG_QUALITY, 75]
            )

            if not success:
                print(f"Track {track_id}: Image encoding failed")
                continue

            captured_image = base64.b64encode(
                buffer.tobytes()
            ).decode("utf-8")

            payload = {
                "camera_id": CAMERA_ID,
                "timestamp": detected_at,
                "embedding": embedding.tolist(),
                "captured_image": captured_image
            }

            headers = {"X-API-Key": WORKER_API_KEY}
            start_time = time.time()

            response = session.post(
                API_URL,
                json=payload,
                headers=headers,
                timeout=API_TIMEOUT
            )
            response.raise_for_status()

            result = response.json()
            response_time = time.time() - start_time

            with state_lock:
                track_results[track_id] = {
                    "result": result,
                    "updated_at": time.time()
                }

            print(
                f"Track {track_id} | "
                f"Queue: {queue_wait_ms:.0f}ms | "
                f"API: {response_time:.2f}s | "
                f"Total worker: {queue_wait_ms / 1000 + response_time:.2f}s | "
                f"Result: {result}"
            )

        except requests.exceptions.Timeout:
            print(f"Track {track_id}: API TIMEOUT")
            with state_lock:
                track_results[track_id] = {
                    "result": {"error": "API timeout"},
                    "updated_at": time.time()
                }

        except requests.exceptions.RequestException as error:
            print(f"Track {track_id}: API ERROR: {error}")
            if error.response is not None:
                print("Backend error details:", error.response.text)

            with state_lock:
                track_results[track_id] = {
                    "result": {"error": "API request failed"},
                    "updated_at": time.time()
                }

        except Exception as error:
            print(f"Track {track_id}: ERROR: {error}")

        finally:
            request_queue.task_done()

    session.close()



# LOAD INSIGHTFACE
# ==================================================

print("Loading RetinaFace + ArcFace...")

app = FaceAnalysis(
    name="buffalo_l",
    providers=["CPUExecutionProvider"]
)

app.prepare(
    ctx_id=-1,
    det_size=DETECTION_SIZE
)

print("AI models loaded successfully!")


# ==================================================
# START CAMERA
# ==================================================

cap = None

# ==================================================
# START API THREAD
# ==================================================

worker_thread = threading.Thread(
    target=api_worker,
    daemon=True
)

worker_thread.start()

# Start camera control API in a background thread
control_server_thread = threading.Thread(
    target=lambda: uvicorn.run(
        control_app,
        host="127.0.0.1",
        port=8002,
        log_level="warning"
    ),
    daemon=True
)

control_server_thread.start()


print("\nCrimeVision Multi-Face Worker Started")
print("Camera ID:", CAMERA_ID)
print("Backend:", API_URL)
print("Worker authentication: Enabled")
print("Multiple face processing: Enabled")
print("Press Q to quit.")


# ==================================================
# MAIN LOOP
# ==================================================

frame_count = 0
detections = []

previous_time = time.time()
fps = 0

try:
    while not stop_worker.is_set():
        # Camera OFF: release webcam from the capture thread.
        if not camera_enabled.is_set():
            if cap is not None:
                cap.release()
                cap = None

            camera_status = "offline"
            with frame_lock:
                latest_frame = None

            time.sleep(0.2)
            continue

        # Camera ON: open webcam when needed.
        if cap is None:
            camera_status = "starting"
            cap = cv2.VideoCapture(CAMERA_SOURCE)
            cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)

            if not cap.isOpened():
                cap.release()
                cap = None
                camera_status = "offline"
                print("Webcam could not be opened.")
                time.sleep(1)
                continue

            cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
            cap.set(cv2.CAP_PROP_FRAME_WIDTH, FRAME_WIDTH)
            cap.set(cv2.CAP_PROP_FRAME_HEIGHT, FRAME_HEIGHT)

            camera_status = "online"
            print("Webcam is ONLINE.")

        ret, frame = cap.read()
        if not ret:
            print("Camera frame unavailable.")
            cap.release()
            cap = None
            camera_status = "offline"
            time.sleep(0.5)
            continue

        # Timestamp belongs to this exact frame; never regenerate it in api_worker.
        frame_detected_at = datetime.now(timezone.utc).isoformat(timespec="milliseconds")

        frame_count += 1

        # ------------------------------------------
        # DETECT ALL FACES
        # ------------------------------------------

        if frame_count % DETECTION_INTERVAL == 0:

            inference_start = time.perf_counter()
            faces = app.get(frame)
            inference_ms = (time.perf_counter() - inference_start) * 1000
            print(f"[LATENCY] Camera {CAMERA_ID} inference: {inference_ms:.0f} ms")

            detections = update_tracks(faces)

            current_time = time.time()

            for detection in detections:

                face = detection["face"]
                track_id = detection["track_id"]

                embedding = np.asarray(
                    face.normed_embedding,
                    dtype=np.float32
                )

                if embedding.shape != (512,):
                    continue

                if not np.all(np.isfinite(embedding)):
                    continue

                norm = np.linalg.norm(embedding)

                if norm == 0:
                    continue

                embedding = embedding / norm

                with state_lock:

                    last_request = last_track_request.get(
                        track_id,
                        0
                    )

                    can_send = (
                        current_time - last_request
                        >= FACE_API_COOLDOWN
                    )

                    if can_send:

                        try:

                            task = (
                                track_id,
                                embedding.copy(),
                                frame.copy(),
                                frame_detected_at,
                                time.perf_counter()
                            )

                            # Drop the oldest pending task if the queue is full.
                            try:
                                request_queue.put_nowait(task)
                            except queue.Full:
                                try:
                                    request_queue.get_nowait()
                                    request_queue.task_done()
                                except queue.Empty:
                                    pass
                                try:
                                    request_queue.put_nowait(task)
                                except queue.Full:
                                    print(f"API queue full. Track {track_id} skipped.")

                            last_track_request[track_id] = current_time

                            track_results[track_id] = {
                                "result": {"pending": True},
                                "updated_at": current_time
                            }

                        except queue.Full:

                            print(
                                "API queue full. "
                                f"Track {track_id} skipped."
                            )

        # ------------------------------------------
        # DRAW EVERY FACE AND ITS RESULT
        # ------------------------------------------

        for detection in detections:

            face = detection["face"]
            track_id = detection["track_id"]

            x1, y1, x2, y2 = map(
                int,
                face.bbox
            )

            with state_lock:

                track_data = track_results.get(track_id)

                result = (
                    track_data["result"]
                    if track_data
                    else None
                )

            color = (0, 255, 255)
            label = f"Face ID: {track_id}"

            if result:

                if result.get("pending"):

                    label += " | Checking"

                elif result.get("error"):

                    label += " | API Error"
                    color = (0, 0, 255)

                elif result.get("match_found"):

                    name = result.get(
                        "candidate_name",
                        "Candidate"
                    )

                    score = result.get(
                        "similarity_score",
                        0
                    )

                    label += f" | {name}: {score:.2f}"
                    color = (0, 255, 0)

                else:

                    label += " | No Match"
                    color = (0, 165, 255)

            cv2.rectangle(
                frame,
                (x1, y1),
                (x2, y2),
                color,
                2
            )

            cv2.putText(
                frame,
                label[:65],
                (x1, max(y1 - 10, 20)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                color,
                2
            )

        # ------------------------------------------
        # DISPLAY INFORMATION
        # ------------------------------------------

        current_time = time.time()

        elapsed = current_time - previous_time

        if elapsed > 0:
            fps = 1 / elapsed

        previous_time = current_time

        cv2.putText(
            frame,
            f"FPS: {fps:.1f}",
            (15, 30),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 255),
            2
        )

        cv2.putText(
            frame,
            f"Detected Faces: {len(detections)}",
            (15, 60),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 255),
            2
        )

        cv2.putText(
            frame,
            f"API Queue: {request_queue.qsize()}",
            (15, 90),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (255, 255, 0),
            2
        )
        # Share the latest annotated frame with the preview API
        with frame_lock:
            latest_frame = frame.copy()
        cv2.imshow(
            "CrimeVision 2.0 - Multi-Face Edge Worker",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

finally:
    print("\nStopping CrimeVision...")

    if cap is not None:
        cap.release()

    camera_status = "offline"
    with frame_lock:
        latest_frame = None

    cv2.destroyAllWindows()
    stop_worker.set()

    try:
        request_queue.put_nowait(None)
    except queue.Full:
        pass

    worker_thread.join(timeout=18)
    print("CrimeVision Multi-Face Worker Stopped.")
