"""
CrewMind — Alert System
Generates, logs, and manages alerts based on emotional thresholds.
"""

from datetime import datetime
from typing import Optional


# Alert thresholds
THRESHOLDS = {
    "stress_critical": 0.75,
    "stress_warning": 0.55,
    "anxiety_critical": 0.70,
    "anxiety_warning": 0.50,
    "fatigue_critical": 0.75,
    "fatigue_warning": 0.55,
}


def check_and_generate_alerts(
    stress: float, anxiety: float, fatigue: float,
    emotion: str, drift_severity: str, db_module
) -> list:
    """
    Check metrics against thresholds and generate appropriate alerts.
    Saves alerts to database and returns list of new alerts.
    """
    new_alerts = []

    # Stress alerts
    if stress >= THRESHOLDS["stress_critical"]:
        alert = {
            "type": "STRESS_CRITICAL",
            "severity": "CRITICAL",
            "message": f"🚨 Critical stress level detected ({int(stress*100)}%). Ground Control Intervention Recommended.",
            "data": {"stress": stress, "emotion": emotion}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    elif stress >= THRESHOLDS["stress_warning"]:
        alert = {
            "type": "STRESS_WARNING",
            "severity": "WARNING",
            "message": f"⚠ Elevated stress level detected ({int(stress*100)}%). Monitoring recommended.",
            "data": {"stress": stress}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    # Anxiety alerts
    if anxiety >= THRESHOLDS["anxiety_critical"]:
        alert = {
            "type": "ANXIETY_CRITICAL",
            "severity": "CRITICAL",
            "message": f"🚨 Critical anxiety level detected ({int(anxiety*100)}%). Immediate support recommended.",
            "data": {"anxiety": anxiety, "emotion": emotion}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    elif anxiety >= THRESHOLDS["anxiety_warning"]:
        alert = {
            "type": "ANXIETY_WARNING",
            "severity": "WARNING",
            "message": f"⚠ Elevated anxiety detected ({int(anxiety*100)}%). Support session advised.",
            "data": {"anxiety": anxiety}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    # Fatigue alerts
    if fatigue >= THRESHOLDS["fatigue_critical"]:
        alert = {
            "type": "FATIGUE_CRITICAL",
            "severity": "CRITICAL",
            "message": f"🚨 Critical fatigue level ({int(fatigue*100)}%). Rest protocol activation recommended.",
            "data": {"fatigue": fatigue}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    elif fatigue >= THRESHOLDS["fatigue_warning"]:
        alert = {
            "type": "FATIGUE_WARNING",
            "severity": "WARNING",
            "message": f"⚠ Fatigue level elevated ({int(fatigue*100)}%). Schedule rest period.",
            "data": {"fatigue": fatigue}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    # Drift alerts
    if drift_severity == "CRITICAL":
        alert = {
            "type": "BEHAVIORAL_DRIFT_CRITICAL",
            "severity": "CRITICAL",
            "message": "🚨 Behavioral Drift Detected — Significant deviation from mission baseline. Ground Control Intervention Recommended.",
            "data": {"drift_severity": drift_severity}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    elif drift_severity == "DRIFT":
        alert = {
            "type": "BEHAVIORAL_DRIFT_WARNING",
            "severity": "WARNING",
            "message": "⚠ Behavioral drift detected — emotional patterns deviating from mission baseline.",
            "data": {"drift_severity": drift_severity}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    # Specific emotion alerts
    if emotion in ["fear", "angry"] and stress > 0.5:
        alert = {
            "type": "EMOTIONAL_STATE_ALERT",
            "severity": "WARNING",
            "message": f"⚠ Intense emotional state ({emotion}) combined with elevated stress. Support session recommended.",
            "data": {"emotion": emotion, "stress": stress}
        }
        new_alerts.append(alert)
        db_module.save_alert(alert["type"], alert["severity"], alert["message"], alert["data"])

    return new_alerts


def get_alert_summary(alerts: list) -> dict:
    """Summarize alert list by severity."""
    critical = sum(1 for a in alerts if a.get("severity") == "CRITICAL")
    warning = sum(1 for a in alerts if a.get("severity") == "WARNING")
    watch = sum(1 for a in alerts if a.get("severity") == "WATCH")
    return {
        "critical_count": critical,
        "warning_count": warning,
        "watch_count": watch,
        "total": len(alerts),
        "intervention_required": critical > 0
    }
