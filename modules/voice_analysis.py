"""
CrewMind — Voice Analysis
Uses librosa to extract stress/fatigue indicators from audio.
Accepts base64-encoded audio or raw bytes from the browser.
"""

import io
import base64
import numpy as np
from typing import Optional

try:
    import librosa
    LIBROSA_AVAILABLE = True
except ImportError:
    LIBROSA_AVAILABLE = False


def analyze_audio_bytes(audio_bytes: bytes, sample_rate: int = 22050) -> dict:
    """Extract voice stress indicators from raw audio bytes."""
    if not LIBROSA_AVAILABLE:
        return _mock_voice_result("librosa not installed")
    try:
        audio_file = io.BytesIO(audio_bytes)
        y, sr = librosa.load(audio_file, sr=sample_rate, mono=True, duration=30)

        # Core features
        rms = float(np.mean(librosa.feature.rms(y=y)))
        zcr = float(np.mean(librosa.feature.zero_crossing_rate(y=y)))

        # Pitch (fundamental frequency)
        pitches, magnitudes = librosa.piptrack(y=y, sr=sr)
        pitch_vals = pitches[magnitudes > np.percentile(magnitudes, 75)]
        avg_pitch = float(np.mean(pitch_vals)) if len(pitch_vals) > 0 else 0.0

        # MFCCs — capture vocal tract characteristics
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfcc_means = np.mean(mfccs, axis=1).tolist()

        # Speech rate proxy (ZCR variance)
        zcr_var = float(np.var(librosa.feature.zero_crossing_rate(y=y)))

        # Tremor (pitch variance)
        pitch_var = float(np.var(pitch_vals)) if len(pitch_vals) > 0 else 0.0

        # Compute stress/fatigue scores
        stress_score = _compute_stress(rms, avg_pitch, zcr, pitch_var)
        fatigue_score = _compute_fatigue(rms, zcr, zcr_var, mfcc_means)
        anxiety_score = _compute_anxiety(avg_pitch, pitch_var, zcr_var)

        return {
            "success": True,
            "source": "librosa",
            "features": {
                "rms_energy": round(rms, 5),
                "avg_pitch_hz": round(avg_pitch, 2),
                "zero_crossing_rate": round(zcr, 5),
                "pitch_variance": round(pitch_var, 4),
                "speech_rate_proxy": round(zcr_var * 1000, 4),
                "mfcc_mean_1": round(mfcc_means[0], 3) if mfcc_means else 0.0
            },
            "stress_score": round(stress_score, 3),
            "fatigue_score": round(fatigue_score, 3),
            "anxiety_score": round(anxiety_score, 3),
            "voice_state": _classify_voice_state(stress_score, fatigue_score, anxiety_score)
        }
    except Exception as e:
        return _mock_voice_result(str(e))


def analyze_audio_base64(b64_string: str) -> dict:
    """Analyze audio from base64-encoded string."""
    try:
        if "," in b64_string:
            b64_string = b64_string.split(",", 1)[1]
        audio_bytes = base64.b64decode(b64_string)
        return analyze_audio_bytes(audio_bytes)
    except Exception as e:
        return _mock_voice_result(str(e))


def _compute_stress(rms: float, pitch: float, zcr: float, pitch_var: float) -> float:
    score = 0.0
    # High energy + high pitch + high pitch variance = stress
    if rms > 0.05: score += 0.3
    elif rms > 0.02: score += 0.15
    if pitch > 200: score += 0.25
    elif pitch > 150: score += 0.10
    if pitch_var > 2000: score += 0.25
    elif pitch_var > 500: score += 0.10
    if zcr > 0.15: score += 0.20
    return min(score, 1.0)


def _compute_fatigue(rms: float, zcr: float, zcr_var: float, mfccs: list) -> float:
    score = 0.0
    # Low energy + low speech rate = fatigue
    if rms < 0.01: score += 0.35
    elif rms < 0.02: score += 0.20
    if zcr < 0.05: score += 0.25
    elif zcr < 0.08: score += 0.10
    if zcr_var < 0.001: score += 0.20
    # Low first MFCC often indicates muffled/tired speech
    if mfccs and mfccs[0] < -200: score += 0.20
    return min(score, 1.0)


def _compute_anxiety(pitch: float, pitch_var: float, zcr_var: float) -> float:
    score = 0.0
    if pitch_var > 3000: score += 0.35
    elif pitch_var > 1000: score += 0.20
    if zcr_var > 0.01: score += 0.35
    elif zcr_var > 0.005: score += 0.15
    if pitch > 220: score += 0.30
    return min(score, 1.0)


def _classify_voice_state(stress: float, fatigue: float, anxiety: float) -> str:
    if stress > 0.6: return "stressed"
    if fatigue > 0.6: return "fatigued"
    if anxiety > 0.6: return "anxious"
    if stress > 0.4 or anxiety > 0.4: return "tense"
    if fatigue > 0.4: return "tired"
    return "calm"


def _mock_voice_result(reason: str = "") -> dict:
    return {
        "success": True, "source": "simulated",
        "features": {"rms_energy": 0.025, "avg_pitch_hz": 160.0,
                     "zero_crossing_rate": 0.08, "pitch_variance": 500.0,
                     "speech_rate_proxy": 2.0, "mfcc_mean_1": -150.0},
        "stress_score": 0.15, "fatigue_score": 0.20, "anxiety_score": 0.10,
        "voice_state": "calm", "note": reason
    }
