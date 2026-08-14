from ultralytics import YOLO
import cv2
import requests
import time

model = YOLO("yolov8n.pt")

cap = cv2.VideoCapture(0)

last_sent = 0

while True:

    success, frame = cap.read()

    results = model(frame)

    person_detected = False
    confidence = 0

    for box in results[0].boxes:

        cls = int(box.cls[0])

        if cls == 0 and float(box.conf[0]) > 0.7:

            person_detected = True
            confidence = float(box.conf[0])

            break

    current_time = time.time()

    if (
        person_detected
        and current_time - last_sent > 5
    ):

        requests.post(
            "http://localhost:8080/api/v1/detection",
            json={
                "personDetected": True,
                "confidence": confidence
            }
        )

        print(
            f"PERSON DETECTED | Confidence: {confidence:.2f}"
        )

        last_sent = current_time

    elif not person_detected:
        print("NO PERSON")

    annotated = results[0].plot()

    cv2.imshow(
        "GridEye Detection",
        annotated
    )

    if cv2.waitKey(1) == 27:
        break

cap.release()
cv2.destroyAllWindows()