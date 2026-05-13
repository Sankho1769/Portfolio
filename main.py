from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional
from pathlib import Path

import base64
import cv2
import numpy as np

from emotion import detect_emotion

from offline_voice import (
    listen_offline,
    speak_offline
)

from modules import memory_system

from modules.ollama_llm import (
    generate_response,
    check_ollama_available,
    get_available_models
)

from modules.emotion_detection import (
    analyze_image_base64
)

from modules.voice_analysis import (
    analyze_audio_bytes,
    analyze_audio_base64
)

from modules.character_profiles import (
    get_character_list
)

from modules.memory_system import (
    init_db,
    save_conversation,
    get_recent_conversations,
    save_emotional_state,
    get_emotional_timeline,
    get_emotion_distribution,
    save_memory,
    get_memories,
    get_relevant_memories,
    delete_memory,
    get_alerts,
    clear_alerts,
    get_full_status,
    get_adaptive_context,
    get_conversation_history_text
)

from modules.behavioral_drift import analyze_drift

from modules.alert_system import (
    check_and_generate_alerts,
    get_alert_summary
)

try:

    from vaderSentiment.vaderSentiment import (
        SentimentIntensityAnalyzer
    )

    vader = SentimentIntensityAnalyzer()

    VADER_AVAILABLE = True

except ImportError:

    VADER_AVAILABLE = False


app = FastAPI(
    title="CrewMind API",
    description="Offline AI Astronaut Emotional Support System",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = (
    Path(__file__).parent / "frontend"
)

app.mount(
    "/app",
    StaticFiles(
        directory=str(FRONTEND_DIR),
        html=True
    ),
    name="frontend"
)

init_db()


class ConversationRequest(BaseModel):

    message: str
    character: str = "friend"
    session_id: str = ""

    face_emotion: Optional[str] = None
    face_stress: Optional[float] = None
    face_anxiety: Optional[float] = None
    face_fatigue: Optional[float] = None

    voice_stress: Optional[float] = None


class MemoryRequest(BaseModel):

    content: str
    category: str = "general"
    emotional_weight: float = 0.5


class ImageBase64Request(BaseModel):

    image: str


class AudioBase64Request(BaseModel):

    audio: str


@app.get("/")
def root():

    return FileResponse(
        str(FRONTEND_DIR / "astronaut.html")
    )


@app.get("/health")
def health():

    return {
        "status": "online",
        "ollama": check_ollama_available(),
        "models": get_available_models(),
        "system": "CrewMind v2.0"
    }


# @app.post("/converse")
# def converse(req: ConversationRequest):

#     sentiment = {
#         "compound": 0.0
#     }

#     if VADER_AVAILABLE:

#         sentiment = vader.polarity_scores(
#             req.message
#         )

#     face_emotion = (
#         req.face_emotion or "neutral"
#     )

#     face_stress = (
#         req.face_stress or 0.0
#     )

#     face_anxiety = (
#         req.face_anxiety or 0.0
#     )

#     face_fatigue = (
#         req.face_fatigue or 0.0
#     )

#     voice_stress = (
#         req.voice_stress or 0.0
#     )

#     compound_stress = (
#         (face_stress * 0.5)
#         + (voice_stress * 0.3)
#         + (
#             max(
#                 0,
#                 -sentiment["compound"]
#             ) * 0.2
#         )
#     )

#     combined_stress = round(
#         compound_stress,
#         3
#     )

#     if combined_stress > 0.65:

#         emotional_state = "stressed"

#     elif face_emotion in [
#         "fear",
#         "anxiety"
#     ]:

#         emotional_state = "anxious"

#     elif (
#         face_emotion in ["sad"]
#         or face_fatigue > 0.6
#     ):

#         emotional_state = "fatigued"

#     elif sentiment["compound"] < -0.3:

#         emotional_state = "sad"

#     else:

#         emotional_state = face_emotion

#     memories = get_relevant_memories(
#         emotional_state,
#         limit=3
#     )

#     adaptive_ctx = get_adaptive_context()

#     result = generate_response(
#         user_message=req.message,
#         character_id=req.character,
#         emotional_state=emotional_state,
#         memories=memories,
#         history_summary=adaptive_ctx,
#         stress_level=combined_stress
#     )

#     save_conversation(
#         character=req.character,
#         astronaut_text=req.message,
#         ai_response=result["response"],
#         detected_emotion=emotional_state,
#         sentiment_score=sentiment["compound"],
#         stress_level=combined_stress,
#         voice_stress=voice_stress,
#         session_id=req.session_id
#     )

#     save_emotional_state(
#         emotion=emotional_state,
#         confidence=0.7,
#         stress=combined_stress,
#         anxiety=face_anxiety,
#         fatigue=face_fatigue,
#         source="multimodal"
#     )

#     drift = analyze_drift(
#         memory_system
#     )

#     new_alerts = check_and_generate_alerts(
#         stress=combined_stress,
#         anxiety=face_anxiety,
#         fatigue=face_fatigue,
#         emotion=emotional_state,
#         drift_severity=drift["severity"],
#         db_module=memory_system
#     )

#     return {
#         "response": result["response"],
#         "character": req.character,
#         "emotional_state": emotional_state,
#         "combined_stress": combined_stress,
#         "sentiment": sentiment["compound"],
#         "ollama_available": result["ollama_available"],
#         "model_used": result.get(
#             "model",
#             "unknown"
#         ),
#         "memory_recalled": result.get(
#             "memory_recalled"
#         ),
#         "drift": drift,
#         "new_alerts": new_alerts
#     }


@app.post("/detect-emotion")
async def detect(req: ImageBase64Request):

    try:

        image_data = req.image.split(",")[1]

        image_bytes = base64.b64decode(
            image_data
        )

        np_arr = np.frombuffer(
            image_bytes,
            np.uint8
        )

        frame = cv2.imdecode(
            np_arr,
            cv2.IMREAD_COLOR
        )

        detected = detect_emotion(frame)

        print(
            "FINAL DETECTED:",
            detected
        )

        return {
            "success": True,
            "emotion": detected["emotion"],
            "stress": detected["stress"],
            "anxiety": detected["anxiety"],
            "fatigue": detected["fatigue"]
        }

    except Exception as e:

        print(
            "DETECT ERROR:",
            e
        )

        return {
            "success": False,
            "error": str(e)
        }


@app.post("/emotion/analyze/base64")
def emotion_from_base64(
    req: ImageBase64Request
):

    result = analyze_image_base64(
        req.image
    )

    if result["success"]:

        save_emotional_state(
            emotion=result["dominant_emotion"],
            confidence=result["confidence"],
            stress=result["stress_level"],
            anxiety=result["anxiety_level"],
            fatigue=result["fatigue_score"],
            source="face",
            face_data=result
        )

    return result


@app.post("/voice/analyze/upload")
async def voice_from_upload(
    file: UploadFile = File(...)
):

    audio_bytes = await file.read()

    result = analyze_audio_bytes(
        audio_bytes
    )

    if result["success"]:

        save_emotional_state(
            emotion=result["voice_state"],
            stress=result["stress_score"],
            anxiety=result["anxiety_score"],
            fatigue=result["fatigue_score"],
            source="voice",
            voice_data=result
        )

    return result


@app.post("/voice/analyze/base64")
def voice_from_base64(
    req: AudioBase64Request
):

    return analyze_audio_base64(
        req.audio
    )


@app.post("/offline-listen")
def offline_listen():

    text = listen_offline()

    return {
        "text": text
    }

@app.post("/offline-speak")
def offline_speak_api(data: dict):

    text = data.get("text", "")

    if text:

        speak_offline(text)

    return {
        "success": True
    }


@app.post("/converse")
def converse(req: ConversationRequest):

    sentiment = {
        "compound": 0.0
    }

    if VADER_AVAILABLE:

        sentiment = vader.polarity_scores(
            req.message
        )

    face_emotion = (
        req.face_emotion or "neutral"
    )

    face_stress = (
        req.face_stress or 0.0
    )

    face_anxiety = (
        req.face_anxiety or 0.0
    )

    face_fatigue = (
        req.face_fatigue or 0.0
    )

    voice_stress = (
        req.voice_stress or 0.0
    )

    compound_stress = (
        (face_stress * 0.5)
        + (voice_stress * 0.3)
        + (
            max(
                0,
                -sentiment["compound"]
            ) * 0.2
        )
    )

    combined_stress = round(
        compound_stress,
        3
    )

    if combined_stress > 0.65:

        emotional_state = "stressed"

    elif face_emotion in [
        "fear",
        "anxiety"
    ]:

        emotional_state = "anxious"

    elif (
        face_emotion in ["sad"]
        or face_fatigue > 0.6
    ):

        emotional_state = "fatigued"

    elif sentiment["compound"] < -0.3:

        emotional_state = "sad"

    else:

        emotional_state = face_emotion

    memories = get_relevant_memories(
        emotional_state,
        limit=3
    )

    adaptive_ctx = get_adaptive_context()

    result = generate_response(
        user_message=req.message,
        character_id=req.character,
        emotional_state=emotional_state,
        memories=memories,
        history_summary=adaptive_ctx,
        stress_level=combined_stress
    )

    # SPEAK RESPONSE OFFLINE
    speak_offline(
        result["response"]
    )

    save_conversation(
        character=req.character,
        astronaut_text=req.message,
        ai_response=result["response"],
        detected_emotion=emotional_state,
        sentiment_score=sentiment["compound"],
        stress_level=combined_stress,
        voice_stress=voice_stress,
        session_id=req.session_id
    )

    save_emotional_state(
        emotion=emotional_state,
        confidence=0.7,
        stress=combined_stress,
        anxiety=face_anxiety,
        fatigue=face_fatigue,
        source="multimodal"
    )

    drift = analyze_drift(
        memory_system
    )

    new_alerts = check_and_generate_alerts(
        stress=combined_stress,
        anxiety=face_anxiety,
        fatigue=face_fatigue,
        emotion=emotional_state,
        drift_severity=drift["severity"],
        db_module=memory_system
    )

    return {
        "response": result["response"],
        "character": req.character,
        "emotional_state": emotional_state,
        "combined_stress": combined_stress,
        "sentiment": sentiment["compound"],
        "ollama_available": result["ollama_available"],
        "model_used": result.get(
            "model",
            "unknown"
        ),
        "memory_recalled": result.get(
            "memory_recalled"
        ),
        "drift": drift,
        "new_alerts": new_alerts
    }


if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8001
    )


@app.get("/memory")
def get_all_memories():

    return {
        "memories": get_memories(limit=50)
    }


@app.post("/memory")
def add_memory(req: MemoryRequest):

    save_memory(
        req.content,
        req.category,
        req.emotional_weight
    )

    return {
        "status": "saved"
    }


@app.delete("/memory/{memory_id}")
def remove_memory(
    memory_id: int
):

    delete_memory(memory_id)

    return {
        "status": "deleted"
    }


@app.get("/characters")
def get_characters():

    return {
        "characters": get_character_list()
    }


@app.get("/status")
def get_status():

    return get_full_status()


@app.get("/alerts")
def get_all_alerts():

    alerts = get_alerts(limit=50)

    summary = get_alert_summary(
        alerts
    )

    return {
        "alerts": alerts,
        "summary": summary
    }


@app.delete("/alerts/clear")
def clear_all_alerts():

    clear_alerts()

    return {
        "status": "cleared"
    }


@app.get("/drift")
def get_drift():

    return analyze_drift(
        memory_system
    )


@app.get("/emotional/timeline")
def emotional_timeline(
    hours: int = 24
):

    return {
        "timeline":
        get_emotional_timeline(
            hours=hours
        )
    }


@app.get("/conversation/history")
def conversation_history(
    limit: int = 20
):

    return {
        "conversations":
        get_recent_conversations(
            limit=limit
        )
    }


@app.get("/emotion/distribution")
def emotion_dist():

    return {
        "distribution":
        get_emotion_distribution()
    }


# if __name__ == "__main__":

#     import uvicorn

#     uvicorn.run(
#         "main:app",
#         host="0.0.0.0",
#         port=8001,
#         reload=True
#     )