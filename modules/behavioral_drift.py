"""
CrewMind — Behavioral Drift Detection
Compares current emotional state against historical baseline.
Triggers alerts when deviation becomes significant.
"""

import json
from datetime import datetime, timedelta
from typing import Optional


def compute_baseline(db_module) -> dict:
    """Compute baseline from early session data (first 10 sessions)."""
    conn = db_module._get_conn()
    rows = conn.execute("""
        SELECT stress_level, anxiety_level, fatigue_score, emotion
        FROM emotional_states ORDER BY timestamp ASC LIMIT 50
    """).fetchall()
    conn.close()

    if len(rows) < 3:
        # Not enough data — use neutral baseline
        return {
            "avg_stress": 0.15,
            "avg_anxiety": 0.10,
            "avg_fatigue": 0.20,
            "dominant_emotion": "neutral",
            "session_count": len(rows),
            "computed_at": datetime.utcnow().isoformat()
        }

    stresses = [r["stress_level"] or 0 for r in rows]
    anxieties = [r["anxiety_level"] or 0 for r in rows]
    fatigues = [r["fatigue_score"] or 0 for r in rows]

    emotion_counts = {}
    for r in rows:
        e = r["emotion"] or "neutral"
        emotion_counts[e] = emotion_counts.get(e, 0) + 1

    dominant = max(emotion_counts, key=emotion_counts.get)

    baseline = {
        "avg_stress": round(sum(stresses) / len(stresses), 3),
        "avg_anxiety": round(sum(anxieties) / len(anxieties), 3),
        "avg_fatigue": round(sum(fatigues) / len(fatigues), 3),
        "dominant_emotion": dominant,
        "session_count": len(rows),
        "computed_at": datetime.utcnow().isoformat()
    }

    # Save to DB
    conn = db_module._get_conn()
    conn.execute("""
        INSERT INTO behavioral_baseline (computed_at, avg_stress, avg_anxiety, avg_fatigue,
        dominant_emotion, session_count, data)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (baseline["computed_at"], baseline["avg_stress"], baseline["avg_anxiety"],
          baseline["avg_fatigue"], baseline["dominant_emotion"],
          baseline["session_count"], json.dumps(baseline)))
    conn.commit()
    conn.close()

    return baseline


def get_latest_baseline(db_module) -> dict:
    """Get the most recently computed baseline."""
    conn = db_module._get_conn()
    row = conn.execute("""
        SELECT * FROM behavioral_baseline ORDER BY computed_at DESC LIMIT 1
    """).fetchone()
    conn.close()

    if row:
        return {
            "avg_stress": row["avg_stress"],
            "avg_anxiety": row["avg_anxiety"],
            "avg_fatigue": row["avg_fatigue"],
            "dominant_emotion": row["dominant_emotion"],
            "session_count": row["session_count"],
            "computed_at": row["computed_at"]
        }
    return None


def analyze_drift(db_module) -> dict:
    """
    Compare current 7-session rolling average against baseline.
    Returns drift severity and detailed metrics.
    """
    baseline = get_latest_baseline(db_module)
    if not baseline:
        baseline = compute_baseline(db_module)

    current = db_module.get_recent_avg_metrics(sessions=7)

    # Compute deviation per metric
    stress_dev = current["avg_stress"] - baseline["avg_stress"]
    anxiety_dev = current["avg_anxiety"] - baseline["avg_anxiety"]
    fatigue_dev = current["avg_fatigue"] - baseline["avg_fatigue"]

    # Weighted drift score
    drift_score = (
        abs(stress_dev) * 0.40 +
        abs(anxiety_dev) * 0.35 +
        abs(fatigue_dev) * 0.25
    )

    # Classify severity
    if drift_score < 0.08:
        severity = "NORMAL"
        message = "Behavioral patterns within normal mission parameters."
        color = "#00ff88"
    elif drift_score < 0.18:
        severity = "WATCH"
        message = "Minor behavioral deviation detected. Monitoring recommended."
        color = "#ffaa00"
    elif drift_score < 0.30:
        severity = "DRIFT"
        message = "⚠ Behavioral drift detected. Patterns deviating from baseline."
        color = "#ff6600"
    else:
        severity = "CRITICAL"
        message = "🚨 Significant behavioral drift. Ground Control Intervention Recommended."
        color = "#ff3366"

    return {
        "severity": severity,
        "message": message,
        "color": color,
        "drift_score": round(drift_score, 3),
        "current": {
            "stress": current["avg_stress"],
            "anxiety": current["avg_anxiety"],
            "fatigue": current["avg_fatigue"]
        },
        "baseline": {
            "stress": baseline["avg_stress"],
            "anxiety": baseline["avg_anxiety"],
            "fatigue": baseline["avg_fatigue"]
        },
        "deviations": {
            "stress": round(stress_dev, 3),
            "anxiety": round(anxiety_dev, 3),
            "fatigue": round(fatigue_dev, 3)
        },
        "timestamp": datetime.utcnow().isoformat()
    }
