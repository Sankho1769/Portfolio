import cv2
import numpy as np
from tensorflow.keras.models import load_model

classifier = load_model(
    "emotion_model.hdf5",
    compile=False
)

face_classifier = cv2.CascadeClassifier(
    cv2.data.haarcascades +
    "haarcascade_frontalface_default.xml"
)

emotion_labels = [
    "Angry",
    "Disgust",
    "Fear",
    "Happy",
    "Neutral",
    "Sad",
    "Surprise"
]

def detect_emotion(frame):

    try:

        gray = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2GRAY
        )

        gray = cv2.equalizeHist(gray)

        faces = face_classifier.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=4,
            minSize=(30, 30)
        )

        if len(faces) == 0:

            return {
                "emotion": "neutral",
                "stress": 0.2,
                "anxiety": 0.1,
                "fatigue": 0.2
            }

        largest_face = max(
            faces,
            key=lambda f: f[2] * f[3]
        )

        (x, y, w, h) = largest_face

        roi_gray = gray[y:y+h, x:x+w]

        roi_gray = cv2.resize(
            roi_gray,
            (64, 64)
        )

        roi_gray = cv2.GaussianBlur(
            roi_gray,
            (5, 5),
            0
        )

        roi = roi_gray.astype("float32") / 255.0

        roi = np.expand_dims(
            roi,
            axis=-1
        )

        roi = np.expand_dims(
            roi,
            axis=0
        )

        prediction = classifier.predict(
            roi,
            verbose=0
        )[0]

        max_index = np.argmax(prediction)

        confidence = prediction[max_index]

        label = emotion_labels[max_index]

        print("Prediction:", prediction)
        print("Detected Label:", label)
        print("Confidence:", confidence)

        if confidence < 0.45:

            return {
                "emotion": "neutral",
                "stress": 0.2,
                "anxiety": 0.1,
                "fatigue": 0.2
            }

        emotion_map = {

            "Happy": {
                "emotion": "happy",
                "stress": 0.1,
                "anxiety": 0.0,
                "fatigue": 0.1
            },

            "Sad": {
                "emotion": "sad",
                "stress": 0.4,
                "anxiety": 0.3,
                "fatigue": 0.8
            },

            "Fear": {
                "emotion": "anxiety",
                "stress": 0.9,
                "anxiety": 1.0,
                "fatigue": 0.5
            },

            "Angry": {
                "emotion": "anxiety",
                "stress": 1.0,
                "anxiety": 0.8,
                "fatigue": 0.4
            },

            "Neutral": {
                "emotion": "neutral",
                "stress": 0.2,
                "anxiety": 0.1,
                "fatigue": 0.2
            },

            "Surprise": {
                "emotion": "alert",
                "stress": 0.5,
                "anxiety": 0.4,
                "fatigue": 0.2
            },

            "Disgust": {
                "emotion": "uneasy",
                "stress": 0.7,
                "anxiety": 0.5,
                "fatigue": 0.3
            }
        }

        return emotion_map.get(
            label,
            {
                "emotion": "neutral",
                "stress": 0.2,
                "anxiety": 0.1,
                "fatigue": 0.2
            }
        )

    except Exception as e:

        print("Emotion Detection Error:", e)

        return {
            "emotion": "neutral",
            "stress": 0.2,
            "anxiety": 0.1,
            "fatigue": 0.2
        }


if __name__ == "__main__":

    cap = cv2.VideoCapture(
        0,
        cv2.CAP_DSHOW
    )

    while True:

        ret, frame = cap.read()

        if not ret:
            break

        detected_emotion = detect_emotion(frame)

        gray = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2GRAY
        )

        faces = face_classifier.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=4,
            minSize=(30, 30)
        )

        for (x, y, w, h) in faces:

            cv2.rectangle(
                frame,
                (x, y),
                (x+w, y+h),
                (0, 255, 0),
                2
            )

            cv2.putText(
                frame,
                detected_emotion["emotion"].upper(),
                (x, y - 10),
                cv2.FONT_HERSHEY_SIMPLEX,
                1,
                (0, 255, 0),
                2
            )

        cv2.imshow(
            "Emotion Detector",
            frame
        )

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

    cap.release()

    cv2.destroyAllWindows()