import cv2
import time


def main():

    print("Starting CrimeVision 2.0...")

    # Initialize webcam
    camera = cv2.VideoCapture(0, cv2.CAP_DSHOW)

    if not camera.isOpened():
        print("ERROR: Camera not found!")
        return

    print("Camera connected successfully!")
    print("Press Q to exit.")

    frame_count = 0
    start_time = time.time()

    while True:

        success, frame = camera.read()

        if not success:
            print("Frame capture failed!")
            break

        frame_count += 1

        elapsed = time.time() - start_time
        fps = frame_count / elapsed if elapsed > 0 else 0

        # Display project name
        cv2.putText(
            frame,
            "CrimeVision 2.0",
            (20, 35),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        # Display FPS
        cv2.putText(
            frame,
            f"FPS: {fps:.2f}",
            (20, 70),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 0),
            2
        )

        cv2.imshow("CrimeVision - Live Camera", frame)

        # Exit using Q
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    camera.release()
    cv2.destroyAllWindows()

    print("Camera closed successfully!")


if __name__ == "__main__":
    main()