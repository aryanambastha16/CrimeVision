import cv2
import time
import csv
import numpy as np

from pathlib import Path
from datetime import datetime
from ultralytics import YOLO


# ==========================================
# CRIMEVISION 2.0 CONFIGURATION
# ==========================================

LOITERING_SECONDS = 15
CAMERA_INDEX = 0
CONFIDENCE = 0.40

ZONE_POINTS = [
    (0.25, 0.25),
    (0.75, 0.25),
    (0.75, 0.85),
    (0.25, 0.85)
]

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "yolov8n.pt"

LOG_DIR = BASE_DIR / "logs"
SNAPSHOT_DIR = BASE_DIR / "snapshots"

LOG_DIR.mkdir(exist_ok=True)
SNAPSHOT_DIR.mkdir(exist_ok=True)

LOG_FILE = LOG_DIR / "crimevision_events.csv"


# ==========================================
# EVENT LOGGER
# ==========================================

def log_event(event_type, track_id, details):

    timestamp = datetime.now().strftime(
        "%Y-%m-%d %H:%M:%S"
    )

    new_file = not LOG_FILE.exists()

    with open(
        LOG_FILE,
        "a",
        newline="",
        encoding="utf-8"
    ) as file:

        writer = csv.writer(file)

        if new_file:
            writer.writerow([
                "Timestamp",
                "Event",
                "Person ID",
                "Details"
            ])

        writer.writerow([
            timestamp,
            event_type,
            track_id,
            details
        ])

    print(
        f"[ALERT] {event_type} | "
        f"Person ID: {track_id} | {details}"
    )


# ==========================================
# SNAPSHOT MANAGER
# ==========================================

def save_snapshot(frame, event_type, track_id):

    timestamp = datetime.now().strftime(
        "%Y%m%d_%H%M%S"
    )

    filename = (
        f"{event_type}_ID{track_id}_{timestamp}.jpg"
    )

    filepath = SNAPSHOT_DIR / filename

    cv2.imwrite(str(filepath), frame)

    print(f"Snapshot saved: {filepath}")


# ==========================================
# MAIN AI ENGINE
# ==========================================

def main():

    print("=" * 45)
    print("       CRIMEVISION 2.0 AI ENGINE")
    print("=" * 45)

    print("Loading YOLO model...")

    model = YOLO(str(MODEL_PATH))

    print("AI Model loaded successfully!")

    camera = cv2.VideoCapture(
        CAMERA_INDEX,
        cv2.CAP_DSHOW
    )

    if not camera.isOpened():

        print("ERROR: Camera not found!")
        return

    print("Camera connected!")
    print("YOLO Detection: ACTIVE")
    print("Person Tracking: ACTIVE")
    print("Zone Monitoring: ACTIVE")
    print("Event Logging: ACTIVE")
    print("Press Q to exit.")

    # Person tracking information
    persons = {}

    start_time = time.monotonic()
    frame_count = 0

    try:

        while True:

            success, frame = camera.read()

            if not success:

                print("Frame capture failed!")
                break

            current_time = time.monotonic()

            frame_count += 1

            height, width = frame.shape[:2]

            # Calculate FPS
            elapsed = current_time - start_time

            fps = (
                frame_count / elapsed
                if elapsed > 0 else 0
            )

            # Convert normalized zone to pixels
            zone = np.array([
                (int(x * width), int(y * height))
                for x, y in ZONE_POINTS
            ], dtype=np.int32)

            # ==================================
            # YOLO + BYTETRACK
            # ==================================

            results = model.track(
                frame,
                persist=True,
                classes=[0],
                tracker="bytetrack.yaml",
                conf=CONFIDENCE,
                verbose=False
            )

            boxes = results[0].boxes

            output = results[0].plot()

            current_ids = set()

            # ==================================
            # DRAW RESTRICTED ZONE
            # ==================================

            cv2.polylines(
                output,
                [zone],
                True,
                (255, 0, 0),
                2
            )

            cv2.putText(
                output,
                "MONITORED ZONE",
                tuple(zone[0]),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (255, 0, 0),
                2
            )

            # ==================================
            # PROCESS PERSON TRACKS
            # ==================================

            if boxes is not None and boxes.id is not None:

                track_ids = (
                    boxes.id.int().cpu().tolist()
                )

                coordinates = (
                    boxes.xyxy.cpu().tolist()
                )

                for track_id, box in zip(
                    track_ids,
                    coordinates
                ):

                    current_ids.add(track_id)

                    x1, y1, x2, y2 = map(
                        int, box
                    )

                    foot_x = (x1 + x2) // 2
                    foot_y = y2

                    inside_zone = (
                        cv2.pointPolygonTest(
                            zone,
                            (foot_x, foot_y),
                            False
                        ) >= 0
                    )

                    # Initialize person state
                    if track_id not in persons:

                        persons[track_id] = {
                            "inside_since": None,
                            "last_seen": current_time,
                            "loitering_alerted": False
                        }

                    person = persons[track_id]

                    person["last_seen"] = current_time

                    # ==================================
                    # ZONE ENTRY
                    # ==================================

                    if inside_zone:

                        if person["inside_since"] is None:

                            person["inside_since"] = (
                                current_time
                            )

                            log_event(
                                "ZONE_ENTRY",
                                track_id,
                                "Person entered monitored zone"
                            )

                            save_snapshot(
                                output,
                                "ZONE_ENTRY",
                                track_id
                            )

                        zone_time = (
                            current_time -
                            person["inside_since"]
                        )

                        # ==================================
                        # LOITERING DETECTION
                        # ==================================

                        if (
                            zone_time >= LOITERING_SECONDS
                            and not person["loitering_alerted"]
                        ):

                            person["loitering_alerted"] = True

                            log_event(
                                "LOITERING",
                                track_id,
                                f"Time in zone: {zone_time:.1f}s"
                            )

                            save_snapshot(
                                output,
                                "LOITERING",
                                track_id
                            )

                            cv2.putText(
                                output,
                                "LOITERING ALERT!",
                                (x1, max(25, y1 - 35)),
                                cv2.FONT_HERSHEY_SIMPLEX,
                                0.7,
                                (0, 0, 255),
                                2
                            )

                        else:

                            cv2.putText(
                                output,
                                f"ZONE TIME: {zone_time:.1f}s",
                                (x1, max(25, y1 - 10)),
                                cv2.FONT_HERSHEY_SIMPLEX,
                                0.5,
                                (0, 255, 255),
                                2
                            )

                    else:

                        # Person exited zone
                        person["inside_since"] = None

                        person["loitering_alerted"] = False

            # ==================================
            # REMOVE LOST TRACKS
            # ==================================

            for track_id in list(persons):

                last_seen = persons[track_id]["last_seen"]

                if current_time - last_seen > 5:

                    persons.pop(track_id)

            # ==================================
            # DASHBOARD OVERLAY
            # ==================================

            cv2.putText(
                output,
                "CRIMEVISION 2.0",
                (20, 35),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.9,
                (0, 255, 0),
                2
            )

            cv2.putText(
                output,
                f"PEOPLE TRACKED: {len(current_ids)}",
                (20, 75),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 255),
                2
            )

            cv2.putText(
                output,
                "AI ENGINE: ACTIVE",
                (20, 110),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 0),
                2
            )

            cv2.putText(
                output,
                f"FPS: {fps:.1f}",
                (20, 145),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (255, 255, 255),
                2
            )

            cv2.imshow(
                "CrimeVision 2.0 - Integrated AI Engine",
                output
            )

            if cv2.waitKey(1) & 0xFF == ord("q"):
                break

    finally:

        camera.release()
        cv2.destroyAllWindows()

        print("\nCrimeVision AI Engine stopped.")


# ==========================================
# APPLICATION ENTRY POINT
# ==========================================

if __name__ == "__main__":
    main()