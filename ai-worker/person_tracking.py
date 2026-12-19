import cv2
from ultralytics import YOLO
import time


def main():

    print("Starting CrimeVision 2.0 Person Tracking...")

    # Load YOLO model
    model = YOLO("yolov8n.pt")

    # Open webcam
    camera = cv2.VideoCapture(0, cv2.CAP_DSHOW)

    if not camera.isOpened():
        print("ERROR: Camera not found!")
        return

    print("Camera connected!")
    print("Person tracking activated!")
    print("Press Q to exit.")

    while True:

        success, frame = camera.read()

        if not success:
            print("Frame capture failed!")
            break

        # Track only people (class 0)
        results = model.track(
            frame,
            persist=True,
            classes=[0],
            tracker="bytetrack.yaml",
            conf=0.40,
            verbose=False
        )

        # Draw tracking boxes and IDs
        output = results[0].plot()

        # Count detected people
        person_count = len(results[0].boxes)

        # Display project name
        cv2.putText(
            output,
            "CRIMEVISION 2.0",
            (20, 35),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        # Display tracking status
        cv2.putText(
            output,
            "PERSON TRACKING: ACTIVE",
            (20, 70),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 0),
            2
        )

        # Display person count
        cv2.putText(
            output,
            f"PEOPLE DETECTED: {person_count}",
            (20, 105),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 255),
            2
        )

        cv2.imshow(
            "CrimeVision 2.0 - Person Tracking",
            output
        )

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    camera.release()
    cv2.destroyAllWindows()

    print("Person tracking stopped.")


if __name__ == "__main__":
    main()