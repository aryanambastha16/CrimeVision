import cv2
import time
from ultralytics import YOLO


# CONFIGURATION
LOITERING_SECONDS = 15

# Restricted zone (normalized coordinates)
ZONE_POINTS = [
    (0.25, 0.25),
    (0.75, 0.25),
    (0.75, 0.85),
    (0.25, 0.85)
]


def main():

    print("Starting CrimeVision 2.0 Activity Analyzer...")

    model = YOLO("yolov8n.pt")

    camera = cv2.VideoCapture(0, cv2.CAP_DSHOW)

    if not camera.isOpened():
        print("ERROR: Camera not found!")
        return

    print("Camera connected!")
    print("Activity analysis activated!")
    print("Press Q to exit.")

    # Tracking information
    person_timers = {}
    last_seen = {}

    # Prevent repeated entry alerts
    alerted_entries = set()
    alerted_loitering = set()

    while True:

        success, frame = camera.read()

        if not success:
            print("Frame capture failed!")
            break

        current_time = time.monotonic()

        height, width = frame.shape[:2]

        # Convert normalized zone coordinates to pixels
        zone = [
            (int(x * width), int(y * height))
            for x, y in ZONE_POINTS
        ]

        results = model.track(
            frame,
            persist=True,
            classes=[0],
            tracker="bytetrack.yaml",
            conf=0.40,
            verbose=False
        )

        boxes = results[0].boxes

        # Draw detection boxes
        output = results[0].plot()

        # Draw monitored zone
        cv2.polylines(
            output,
            [__import__("numpy").array(zone)],
            True,
            (255, 0, 0),
            2
        )

        cv2.putText(
            output,
            "MONITORED ZONE",
            (zone[0][0], max(20, zone[0][1] - 10)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (255, 0, 0),
            2
        )

        current_ids = set()

        if boxes is not None and boxes.id is not None:

            track_ids = boxes.id.int().cpu().tolist()
            coordinates = boxes.xyxy.cpu().tolist()

            for track_id, box in zip(track_ids, coordinates):

                current_ids.add(track_id)
                last_seen[track_id] = current_time

                x1, y1, x2, y2 = map(int, box)

                # Calculate person's foot position
                center_x = (x1 + x2) // 2
                foot_y = y2

                inside_zone = (
                    cv2.pointPolygonTest(
                        __import__("numpy").array(zone),
                        (center_x, foot_y),
                        False
                    ) >= 0
                )

                if inside_zone:

                    # Start timer on first zone entry
                    if track_id not in person_timers:

                        person_timers[track_id] = current_time

                    elapsed = (
                        current_time - person_timers[track_id]
                    )

                    # Restricted-zone entry alert
                    if track_id not in alerted_entries:

                        print(
                            f"ALERT: Person ID {track_id} "
                            "entered monitored zone!"
                        )

                        alerted_entries.add(track_id)

                    # Loitering detection
                    if elapsed >= LOITERING_SECONDS:

                        cv2.putText(
                            output,
                            "LOITERING ALERT!",
                            (x1, max(20, y1 - 35)),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.7,
                            (0, 0, 255),
                            2
                        )

                        if track_id not in alerted_loitering:

                            print(
                                f"WARNING: Person ID {track_id} "
                                f"remained in zone for "
                                f"{elapsed:.1f} seconds!"
                            )

                            alerted_loitering.add(track_id)

                    else:

                        cv2.putText(
                            output,
                            f"ZONE TIME: {elapsed:.1f}s",
                            (x1, max(20, y1 - 10)),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.5,
                            (0, 255, 255),
                            2
                        )

                else:

                    # Reset timer after leaving the zone
                    person_timers.pop(track_id, None)
                    alerted_entries.discard(track_id)
                    alerted_loitering.discard(track_id)

        # Remove old tracking records
        for track_id in list(last_seen):

            if current_time - last_seen[track_id] > 5:

                last_seen.pop(track_id, None)
                person_timers.pop(track_id, None)
                alerted_entries.discard(track_id)
                alerted_loitering.discard(track_id)

        # Display information
        cv2.putText(
            output,
            "CRIMEVISION 2.0",
            (20, 35),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        cv2.putText(
            output,
            f"PEOPLE TRACKED: {len(current_ids)}",
            (20, 70),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 255),
            2
        )

        cv2.putText(
            output,
            "ACTIVITY ANALYZER: ACTIVE",
            (20, 105),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 0),
            2
        )

        cv2.imshow(
            "CrimeVision 2.0 - Activity Analyzer",
            output
        )

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    camera.release()
    cv2.destroyAllWindows()

    print("Activity Analyzer stopped.")


if __name__ == "__main__":
    main()