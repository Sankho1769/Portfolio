"""
CrewMind — Memory System
SQLite-backed storage for conversations, emotional states,
astronaut memories, and adaptive learning pattern tracking.
"""

import sqlite3
import json
import os
import re
from datetime import datetime, timedelta
from typing import Optional
from pathlib import Path

DB_PATH = Path(__file__).parent.parent / "data" / "crewmind.db"


def _get_conn():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize all database tables."""
    conn = _get_conn()
    cur = conn.cursor()

    # Conversations table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            character TEXT NOT NULL,
            astronaut_text TEXT NOT NULL,
            ai_response TEXT NOT NULL,
            detected_emotion TEXT,
            sentiment_score REAL,
            stress_level REAL,
            voice_stress REAL,
            session_id TEXT
        )
    """)

    # Emotional states table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS emotional_states (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            emotion TEXT NOT NULL,
            confidence REAL,
            stress_level REAL,
            anxiety_level REAL,
            fatigue_score REAL,
            source TEXT,
            face_data TEXT,
            voice_data TEXT
        )
    """)

    # Memories table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS memories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            content TEXT NOT NULL,
            category TEXT,
            emotional_weight REAL DEFAULT 0.5,
            times_recalled INTEGER DEFAULT 0,
            last_recalled TEXT
        )
    """)

    # Alerts table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            alert_type TEXT NOT NULL,
            severity TEXT NOT NULL,
            message TEXT NOT NULL,
            acknowledged INTEGER DEFAULT 0,
            data TEXT
        )
    """)

    # Behavioral baseline table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS behavioral_baseline (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            computed_at TEXT NOT NULL,
            avg_stress REAL,
            avg_anxiety REAL,
            avg_fatigue REAL,
            dominant_emotion TEXT,
            session_count INTEGER,
            data TEXT
        )
    """)

    conn.commit()
    conn.close()


# ── Conversations ──────────────────────────────────────────────────────────


def save_conversation(character: str, astronaut_text: str, ai_response: str,
                       detected_emotion: str = "neutral", sentiment_score: float = 0.0,
                       stress_level: float = 0.0, voice_stress: float = 0.0,
                       session_id: str = ""):
    conn = _get_conn()
    conn.execute("""
        INSERT INTO conversations (timestamp, character, astronaut_text, ai_response,
        detected_emotion, sentiment_score, stress_level, voice_stress, session_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (datetime.utcnow().isoformat(), character, astronaut_text, ai_response,
          detected_emotion, sentiment_score, stress_level, voice_stress, session_id))
    conn.commit()
    conn.close()
    
    # Auto-extract memories from conversation
    _auto_extract_memories(astronaut_text)


def get_recent_conversations(limit: int = 10) -> list:
    conn = _get_conn()
    rows = conn.execute("""
        SELECT * FROM conversations ORDER BY timestamp DESC LIMIT ?
    """, (limit,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_conversation_history_text(limit: int = 5) -> str:
    """Get recent conversations as context string for the LLM."""
    convos = get_recent_conversations(limit)
    if not convos:
        return ""
    lines = []
    for c in reversed(convos):
        lines.append(f"Astronaut: {c['astronaut_text']}")
        lines.append(f"AI: {c['ai_response']}")
    return "\n".join(lines)


# ── Emotional States ───────────────────────────────────────────────────────


def save_emotional_state(emotion: str, confidence: float = 0.5,
                          stress: float = 0.0, anxiety: float = 0.0,
                          fatigue: float = 0.0, source: str = "face",
                          face_data: dict = None, voice_data: dict = None):
    conn = _get_conn()
    conn.execute("""
        INSERT INTO emotional_states (timestamp, emotion, confidence, stress_level,
        anxiety_level, fatigue_score, source, face_data, voice_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (datetime.utcnow().isoformat(), emotion, confidence, stress, anxiety,
          fatigue, source, json.dumps(face_data or {}), json.dumps(voice_data or {})))
    conn.commit()
    conn.close()


def get_emotional_timeline(hours: int = 24) -> list:
    """Get emotional states for the past N hours."""
    since = (datetime.utcnow() - timedelta(hours=hours)).isoformat()
    conn = _get_conn()
    rows = conn.execute("""
        SELECT * FROM emotional_states WHERE timestamp > ? ORDER BY timestamp ASC
    """, (since,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_emotion_distribution() -> dict:
    """Get count of each emotion in recent history."""
    conn = _get_conn()
    rows = conn.execute("""
        SELECT emotion, COUNT(*) as count FROM emotional_states
        WHERE timestamp > ?
        GROUP BY emotion
    """, ((datetime.utcnow() - timedelta(hours=72)).isoformat(),)).fetchall()
    conn.close()
    return {r["emotion"]: r["count"] for r in rows}


def get_recent_avg_metrics(sessions: int = 7) -> dict:
    """Get rolling average of stress/anxiety/fatigue."""
    conn = _get_conn()
    rows = conn.execute("""
        SELECT AVG(stress_level) as avg_stress, AVG(anxiety_level) as avg_anxiety,
               AVG(fatigue_score) as avg_fatigue
        FROM emotional_states ORDER BY timestamp DESC LIMIT ?
    """, (sessions * 5,)).fetchone()
    conn.close()
    return {
        "avg_stress": round((rows["avg_stress"] or 0), 2),
        "avg_anxiety": round((rows["avg_anxiety"] or 0), 2),
        "avg_fatigue": round((rows["avg_fatigue"] or 0), 2)
    }


# ── Memories ───────────────────────────────────────────────────────────────

# Keywords that indicate a memory-worthy statement
MEMORY_TRIGGERS = [
    r"i (remember|dreamed|always wanted|used to|grew up)",
    r"when i was (a child|young|a kid|little|in school|in college)",
    r"my (mom|dad|mother|father|sister|brother|family|childhood|dream|goal|fear)",
    r"i (want|hope|wish|fear|love|miss|hate)",
    r"(someday|one day|before this mission|back home|after this)",
    r"i (became|decided|chose|applied) (to be|to become|for)",
    r"ever since i was",
    r"it means (so much|everything|a lot)",
    r"i (can't stop|keep) thinking",
    r"(most important|what matters most)",
]


def _auto_extract_memories(text: str):
    """Automatically extract and store memory-worthy statements."""
    text_lower = text.lower()
    for pattern in MEMORY_TRIGGERS:
        if re.search(pattern, text_lower):
            # Store as a memory if it's long enough to be meaningful
            if len(text) > 20:
                save_memory(
                    content=text.strip(),
                    category="auto_extracted",
                    emotional_weight=0.7
                )
            break


def save_memory(content: str, category: str = "general", emotional_weight: float = 0.5):
    """Save a memory. Avoids near-duplicates."""
    conn = _get_conn()
    # Check for near-duplicate (same first 50 chars)
    existing = conn.execute("""
        SELECT id FROM memories WHERE SUBSTR(content, 1, 50) = SUBSTR(?, 1, 50)
    """, (content,)).fetchone()
    
    if not existing:
        conn.execute("""
            INSERT INTO memories (timestamp, content, category, emotional_weight)
            VALUES (?, ?, ?, ?)
        """, (datetime.utcnow().isoformat(), content, category, emotional_weight))
        conn.commit()
    conn.close()


def get_memories(limit: int = 10) -> list:
    """Get stored memories, most emotionally weighted first."""
    conn = _get_conn()
    rows = conn.execute("""
        SELECT * FROM memories ORDER BY emotional_weight DESC, timestamp DESC LIMIT ?
    """, (limit,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_relevant_memories(emotion: str, limit: int = 3) -> list:
    """Get memories most relevant to current emotional state."""
    conn = _get_conn()
    
    # Map emotions to memory categories/keywords
    emotion_keywords = {
        "sad": ["dream", "hope", "family", "goal"],
        "fear": ["courage", "dream", "chose", "mission"],
        "angry": ["purpose", "mission", "goal"],
        "stressed": ["family", "childhood", "dream", "goal"],
        "anxious": ["capable", "dream", "chose"],
        "fatigued": ["perseverance", "mission", "dream"],
        "disgust": ["purpose", "why"],
        "happy": ["family", "goal", "dream"],
        "neutral": [],
        "surprise": []
    }
    
    keywords = emotion_keywords.get(emotion.lower(), [])
    
    rows = conn.execute("""
        SELECT * FROM memories ORDER BY emotional_weight DESC, times_recalled ASC LIMIT ?
    """, (limit,)).fetchall()
    conn.close()
    
    memories = [dict(r) for r in rows]
    
    # Update recall count for returned memories
    if memories:
        conn = _get_conn()
        for m in memories:
            conn.execute("""
                UPDATE memories SET times_recalled = times_recalled + 1, last_recalled = ?
                WHERE id = ?
            """, (datetime.utcnow().isoformat(), m["id"]))
        conn.commit()
        conn.close()
    
    return memories


def delete_memory(memory_id: int):
    conn = _get_conn()
    conn.execute("DELETE FROM memories WHERE id = ?", (memory_id,))
    conn.commit()
    conn.close()


# ── Alerts ─────────────────────────────────────────────────────────────────


def save_alert(alert_type: str, severity: str, message: str, data: dict = None):
    conn = _get_conn()
    conn.execute("""
        INSERT INTO alerts (timestamp, alert_type, severity, message, data)
        VALUES (?, ?, ?, ?, ?)
    """, (datetime.utcnow().isoformat(), alert_type, severity, message,
          json.dumps(data or {})))
    conn.commit()
    conn.close()


def get_alerts(limit: int = 50) -> list:
    conn = _get_conn()
    rows = conn.execute("""
        SELECT * FROM alerts ORDER BY timestamp DESC LIMIT ?
    """, (limit,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def clear_alerts():
    conn = _get_conn()
    conn.execute("DELETE FROM alerts")
    conn.commit()
    conn.close()


# ── Adaptive Learning / Pattern Analysis ───────────────────────────────────


def get_adaptive_context() -> str:
    """Generate an adaptive behavior summary for LLM context."""
    conn = _get_conn()
    
    # Count emotion frequencies in last 20 sessions
    rows = conn.execute("""
        SELECT detected_emotion, COUNT(*) as cnt FROM conversations
        ORDER BY timestamp DESC LIMIT 20
    """).fetchall()
    conn.close()
    
    if not rows:
        return ""
    
    emotion_counts = {}
    for r in rows:
        e = r["detected_emotion"] or "neutral"
        emotion_counts[e] = emotion_counts.get(e, 0) + r["cnt"]
    
    total = sum(emotion_counts.values())
    if total == 0:
        return ""
    
    dominant = max(emotion_counts, key=emotion_counts.get)
    dominant_pct = round(emotion_counts[dominant] / total * 100)
    
    lines = []
    
    if dominant_pct > 50 and dominant in ["stressed", "sad", "fear"]:
        lines.append(f"Persistent {dominant} pattern detected across {dominant_pct}% of recent sessions.")
    
    fatigue_count = emotion_counts.get("fatigued", 0) + emotion_counts.get("tired", 0)
    if fatigue_count > 3:
        lines.append(f"Recurring fatigue pattern detected over multiple mission cycles ({fatigue_count} occurrences).")
    
    if not lines:
        lines.append("Emotional patterns are within normal mission parameters.")
    
    return " ".join(lines)


def get_full_status() -> dict:
    """Get complete status for ground control dashboard."""
    recent_emotion = get_emotional_timeline(hours=1)
    avg_metrics = get_recent_avg_metrics()
    distribution = get_emotion_distribution()
    alerts = get_alerts(limit=20)
    conversations = get_recent_conversations(limit=5)
    adaptive = get_adaptive_context()
    
    # Current emotion
    current_emotion = "neutral"
    if recent_emotion:
        current_emotion = recent_emotion[-1]["emotion"]
    
    # Mission stability (inverse of stress+anxiety)
    stability = max(0, 100 - (avg_metrics["avg_stress"] * 60 + avg_metrics["avg_anxiety"] * 40))
    
    return {
        "current_emotion": current_emotion,
        "stress_level": avg_metrics["avg_stress"],
        "anxiety_level": avg_metrics["avg_anxiety"],
        "fatigue_score": avg_metrics["avg_fatigue"],
        "mission_stability": round(stability, 1),
        "emotion_distribution": distribution,
        "emotional_timeline": [
            {
                "timestamp": e["timestamp"],
                "emotion": e["emotion"],
                "stress": e["stress_level"],
                "anxiety": e["anxiety_level"],
                "fatigue": e["fatigue_score"]
            }
            for e in recent_emotion
        ],
        "alerts": alerts[:10],
        "recent_conversations": [
            {
                "timestamp": c["timestamp"],
                "character": c["character"],
                "summary": c["astronaut_text"][:100] + "..." if len(c["astronaut_text"]) > 100 else c["astronaut_text"],
                "emotion": c["detected_emotion"],
                "stress": c["stress_level"]
            }
            for c in conversations
        ],
        "adaptive_insight": adaptive,
        "conversation_count": len(get_recent_conversations(limit=100))
    }
