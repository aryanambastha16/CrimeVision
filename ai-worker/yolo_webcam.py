import cv2
from ultralytics import YOLO


def main():

    print("Starting CrimeVision 2.0 AI Detection...")

    # Load YOLO model
    model = YOLO("yolov8n.pt")

    # Initialize webcam
    camera = cv2.VideoCapture(0, cv2.CAP_DSHOW)

    if not camera.isOpened():
        print("ERROR: Camera not found!")
        return

    print("AI Model Loaded Successfully!")
    print("Press Q to exit.")

    while True:

        success, frame = camera.read()

        if not success:
            print("Frame capture failed!")
            break

        # Run YOLO detection
        results = model(
            frame,
            conf=0.40,
            verbose=False
        )

        # Draw detections
        annotated_frame = results[0].plot()

        # Display project name
        cv2.putText(
            annotated_frame,
            "CRIMEVISION 2.0 - AI DETECTION",
            (20, 35),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 0),
            2
        )

        cv2.imshow(
            "CrimeVision 2.0 - AI Surveillance",
            annotated_frame
        )

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    camera.release()
    cv2.destroyAllWindows()

    print("CrimeVision AI stopped.")


if __name__ == "__main__":
    main()