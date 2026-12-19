import cv2
import numpy as np
import time
import os
import uuid
from pathlib import Path


from insightface.app import FaceAnalysis
from database.db_connection import get_connection


# ---------------- CONFIGURATION ----------------

CAMERA_INDEX = 0
REQUIRED_PHOTOS = 5
DETECTION_SIZE = (320, 320)

MIN_FACE_SIZE = 80
MIN_BLUR_SCORE = 40
CAPTURE_INTERVAL = 1.5

# Reference photo storage
PROJECT_DIR = Path(__file__).resolve().parent.parent

REFERENCE_DIR = PROJECT_DIR / "backend" / "uploads" / "references"
REFERENCE_DIR.mkdir(parents=True, exist_ok=True)

# ------------------------------------------------


print("Loading RetinaFace + ArcFace models...")

app = FaceAnalysis(
    name="buffalo_l",
    providers=["CPUExecutionProvider"]
)

app.prepare(
    ctx_id=-1,
    det_size=DETECTION_SIZE
)

print("AI models loaded successfully!")


def enroll_person():

    name = input("\nEnter person's full name: ").strip()

    if not name:
        print("ERROR: Name cannot be empty.")
        return

    consent = input(
        "Has this person explicitly consented to biometric enrollment? (yes/no): "
    ).strip().lower()

    if consent != "yes":
        print("Enrollment cancelled. Consent is mandatory.")
        return

    connection = get_connection()

    if connection is None:
        print("ERROR: Database connection failed.")
        return

    cursor = connection.cursor()
    criminal_id = None
    cap = None

    try:

        # Create consented identity record
        cursor.execute(
            """
            INSERT INTO criminals
            (full_name, consent_given, is_active)
            VALUES (%s, TRUE, TRUE)
            RETURNING criminal_id
            """,
            (name,)
        )

        criminal_id = cursor.fetchone()[0]
        connection.commit()

        print(f"\nEnrollment started for ID: {criminal_id}")

        # Open webcam
        cap = cv2.VideoCapture(
            CAMERA_INDEX,
            cv2.CAP_DSHOW
        )

        if not cap.isOpened():
            raise RuntimeError("Webcam not accessible.")

        embeddings = []
        reference_frame = None
        last_capture_time = 0

        print("\nInstructions:")
        print("1. Keep your face clearly visible.")
        print("2. Change your face angle slightly.")
        print("3. Press SPACE to capture a reference.")
        print("4. Press Q to cancel enrollment.")

        while len(embeddings) < REQUIRED_PHOTOS:

            ret, frame = cap.read()

            if not ret:
                print("Cannot read webcam frame.")
                break

            display = frame.copy()
            faces = app.get(frame)

            cv2.putText(
                display,
                f"Captured: {len(embeddings)}/{REQUIRED_PHOTOS}",
                (15, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 255),
                2
            )

            if len(faces) == 1:

                face = faces[0]

                x1, y1, x2, y2 = map(
                    int,
                    face.bbox
                )

                cv2.rectangle(
                    display,
                    (x1, y1),
                    (x2, y2),
                    (0, 255, 0),
                    2
                )

                cv2.putText(
                    display,
                    "One face detected - Press SPACE",
                    (15, 65),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 255, 0),
                    2
                )

            elif len(faces) > 1:

                cv2.putText(
                    display,
                    "Multiple faces detected",
                    (15, 65),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 0, 255),
                    2
                )

            else:

                cv2.putText(
                    display,
                    "No face detected",
                    (15, 65),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 0, 255),
                    2
                )

            cv2.imshow(
                "CrimeVision - Face Enrollment",
                display
            )

            key = cv2.waitKey(1) & 0xFF

            if key == ord("q"):
                print("Enrollment cancelled.")
                break

            if key == 32:

                # Exactly one face required
                if len(faces) != 1:
                    print(
                        "Capture rejected: Exactly one face required."
                    )
                    continue

                current_time = time.time()

                # Prevent rapid duplicate captures
                if current_time - last_capture_time < CAPTURE_INTERVAL:
                    print("Please wait before next capture.")
                    continue

                face = faces[0]

                x1, y1, x2, y2 = map(
                    int,
                    face.bbox
                )

                face_width = x2 - x1
                face_height = y2 - y1

                # Reject small faces
                if (
                    face_width < MIN_FACE_SIZE
                    or face_height < MIN_FACE_SIZE
                ):
                    print("Capture rejected: Face is too small.")
                    continue

                # Reject blurry faces
                gray = cv2.cvtColor(
                    frame,
                    cv2.COLOR_BGR2GRAY
                )

                face_crop = gray[
                    max(0, y1):min(gray.shape[0], y2),
                    max(0, x1):min(gray.shape[1], x2)
                ]

                if face_crop.size == 0:
                    print("Capture rejected: Invalid face crop.")
                    continue

                blur_score = cv2.Laplacian(
                    face_crop,
                    cv2.CV_64F
                ).var()

                if blur_score < MIN_BLUR_SCORE:
                    print("Capture rejected: Image is blurry.")
                    continue

                # Get normalized ArcFace embedding
                embedding = np.asarray(
                    face.normed_embedding,
                    dtype=np.float32
                )

                if embedding.shape != (512,):
                    print("Invalid embedding dimensions.")
                    continue

                if not np.all(np.isfinite(embedding)):
                    print("Invalid embedding values.")
                    continue

                if not np.isclose(
                    np.linalg.norm(embedding),
                    1.0,
                    atol=0.01
                ):
                    print("Embedding normalization failed.")
                    continue

                embeddings.append(
                    embedding.copy()
                )
                if reference_frame is None:
                    reference_frame = frame[
                        max(0, y1):min(frame.shape[0], y2),
                        max(0, x1):min(frame.shape[1], x2)
                    ].copy()

                last_capture_time = current_time

                print(
                    f"Reference {len(embeddings)}/{REQUIRED_PHOTOS} captured."
                )

        cap.release()
        cap = None

        cv2.destroyAllWindows()

        # Require all five references
        if len(embeddings) != REQUIRED_PHOTOS:

            cursor.execute(
                """
                DELETE FROM criminals
                WHERE criminal_id = %s
                """,
                (criminal_id,)
            )

            connection.commit()

            print(
                "Enrollment incomplete. No face embeddings saved."
            )

            return

      # Save first captured reference photo
        if reference_frame is None:
            raise RuntimeError("Reference photo was not captured.")

        project_dir = Path(__file__).resolve().parent.parent
        photo_dir = project_dir / "backend" / "uploads" / "references"
        photo_dir.mkdir(parents=True, exist_ok=True)

        photo_filename = f"criminal_{criminal_id}_front.jpg"
        photo_file = photo_dir / photo_filename

        if not cv2.imwrite(str(photo_file), reference_frame):
            raise RuntimeError("Failed to save reference photo.")

        photo_path = f"references/{photo_filename}"

        cursor.execute(
            """
            INSERT INTO criminal_photos
            (criminal_id, photo_type, photo_path)
            VALUES (%s, %s, %s)
            """,
            (criminal_id, "front", photo_path)
        )

        # Save embeddings in PostgreSQL
        for embedding in embeddings:

            vector_string = "[" + ",".join(
                map(str, embedding.tolist())
            ) + "]"

            cursor.execute(
                """
                INSERT INTO criminal_faces
                (criminal_id, face_embedding)
                VALUES (%s, %s::vector)
                """,
                (criminal_id, vector_string)
            )

        connection.commit()

        print("\n================================")
        print("ENROLLMENT SUCCESSFUL!")
        print("Person:", name)
        print("Criminal ID:", criminal_id)
        print("Reference embeddings:", len(embeddings))
        print("Embedding dimensions: 512")
        print("================================")

    except Exception as error:

        connection.rollback()

        # Remove incomplete identity record
        if criminal_id is not None:

            try:
                cursor.execute(
                    """
                    DELETE FROM criminals
                    WHERE criminal_id = %s
                    """,
                    (criminal_id,)
                )

                connection.commit()

            except Exception:
                connection.rollback()

        print("ENROLLMENT ERROR:", error)

    finally:

        if cap is not None:
            cap.release()

        cv2.destroyAllWindows()

        cursor.close()
        connection.close()


if __name__ == "__main__":
    enroll_person()