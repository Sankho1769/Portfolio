"""
CrewMind — Emotion Detection
Uses DeepFace + OpenCV to detect facial emotions from uploaded images.
Falls back to a safe mock result if DeepFace is not installed.
"""

import base64
import numpy as np
from typing import Optional

try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
except ImportError:
    DEEPFACE_AVAILABLE = False

try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False

EMOTION_SCORES = {
    "angry":    {"stress": 0.80, "anxiety": 0.65, "fatigue": 0.30},
    "disgust":  {"stress": 0.55, "anxiety": 0.45, "fatigue": 0.20},
    "fear":     {"stress": 0.75, "anxiety": 0.90, "fatigue": 0.40},
    "happy":    {"stress": 0.05, "anxiety": 0.05, "fatigue": 0.10},
    "sad":      {"stress": 0.50, "anxiety": 0.55, "fatigue": 0.60},
    "surprise": {"stress": 0.35, "anxiety": 0.40, "fatigue": 0.15},
    "neutral":  {"stress": 0.15, "anxiety": 0.10, "fatigue": 0.20},
}

CREWMIND_EMOTION_MAP = {
    "angry": "stressed", "disgust": "stressed", "fear": "anxious",
    "happy": "calm", "sad": "fatigued", "surprise": "alert", "neutral": "normal",
}


def analyze_image_bytes(image_bytes: bytes) -> dict:
    if not DEEPFACE_AVAILABLE or not CV2_AVAILABLE:
        return _mock_result("DeepFace/OpenCV not installed")
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return _mock_result("Could not decode image")
        results = DeepFace.analyze(img_path=img, actions=["emotion"], enforce_detection=False, silent=True)
        result = results[0] if isinstance(results, list) else results
        dominant = result.get("dominant_emotion", "neutral").lower()
        emotion_scores = result.get("emotion", {})
        norm_scores = {e.lower(): round(s / 100, 3) for e, s in emotion_scores.items()}
        score_data = EMOTION_SCORES.get(dominant, EMOTION_SCORES["neutral"])
        return {
            "success": True, "dominant_emotion": dominant,
            "crewmind_state": CREWMIND_EMOTION_MAP.get(dominant, "normal"),
            "emotion_scores": norm_scores, "stress_level": score_data["stress"],
            "anxiety_level": score_data["anxiety"], "fatigue_score": score_data["fatigue"],
            "face_detected": True, "confidence": norm_scores.get(dominant, 0.5), "source": "deepface"
        }
    except Exception as e:
        return _mock_result(str(e))


def analyze_image_base64(b64_string: str) -> dict:
    try:
        if "," in b64_string:
            b64_string = b64_string.split(",", 1)[1]
        return analyze_image_bytes(base64.b64decode(b64_string))
    except Exception as e:
        return _mock_result(str(e))


def _mock_result(reason: str = "") -> dict:
    import random
    dominant = random.choice(["neutral", "neutral", "happy", "sad", "neutral"])
    score_data = EMOTION_SCORES.get(dominant, EMOTION_SCORES["neutral"])
    return {
        "success": True, "dominant_emotion": dominant,
        "crewmind_state": CREWMIND_EMOTION_MAP.get(dominant, "normal"),
        "emotion_scores": {dominant: 0.6, "neutral": 0.4},
        "stress_level": score_data["stress"], "anxiety_level": score_data["anxiety"],
        "fatigue_score": score_data["fatigue"], "face_detected": False,
        "confidence": 0.5, "source": "simulated", "note": reason
    }
