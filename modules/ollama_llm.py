"""
CrewMind — Ollama LLM Integration
Connects to local Ollama instance running the Phi model.
Handles character-aware prompting, memory injection, and adaptive response.
"""

import requests
import json
import re
from typing import Optional
from modules.character_profiles import get_system_prompt, get_character

OLLAMA_BASE = "http://localhost:11434"
MODEL_NAME = "phi"
TIMEOUT = 30


def check_ollama_available() -> bool:
    """Check if Ollama is running locally."""
    try:
        r = requests.get(f"{OLLAMA_BASE}/api/tags", timeout=3)
        return r.status_code == 200
    except Exception:
        return False


def get_available_models() -> list:
    """Get list of models available in Ollama."""
    try:
        r = requests.get(f"{OLLAMA_BASE}/api/tags", timeout=3)
        data = r.json()
        return [m["name"] for m in data.get("models", [])]
    except Exception:
        return []


def _get_best_model() -> str:
    """Return best available model — prefer phi, fallback to first available."""
    models = get_available_models()
    if not models:
        return MODEL_NAME
    # Prefer phi variants
    for m in models:
        if "phi" in m.lower():
            return m
    # Fallback to any small model
    for m in models:
        if any(x in m.lower() for x in ["gemma", "llama", "mistral", "qwen"]):
            return m
    return models[0] if models else MODEL_NAME


def generate_response(
    user_message: str,
    character_id: str = "friend",
    emotional_state: str = "neutral",
    memories: list = None,
    history_summary: str = "",
    stress_level: float = 0.0
) -> dict:
    """
    Generate an AI response using Ollama Phi model.
    Returns dict with response text and metadata.
    """
    memories = memories or []
    
    if not check_ollama_available():
        return _fallback_response(user_message, character_id, emotional_state, stress_level)
    
    model = _get_best_model()
    system_prompt = get_system_prompt(character_id, emotional_state, memories, history_summary)
    
    # Build the prompt
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_message}
    ]
    
    payload = {
        "model": model,
        "messages": messages,
        "stream": False,
        "options": {
            "temperature": 0.75,
            "top_p": 0.9,
            "num_predict": 100,  # Keep responses short
            "repeat_penalty": 1.1
        }
    }
    
    try:
        r = requests.post(
            f"{OLLAMA_BASE}/api/chat",
            json=payload,
            timeout=TIMEOUT
        )
        
        if r.status_code == 200:
            data = r.json()
            response_text = data.get("message", {}).get("content", "").strip()
            
            # Clean up the response
            response_text = _clean_response(response_text)
            
            # Detect if a memory was recalled in the response
            memory_recalled = _check_memory_recalled(response_text, memories)
            
            return {
                "response": response_text,
                "model": model,
                "ollama_available": True,
                "memory_recalled": memory_recalled,
                "character": character_id
            }
        else:
            return _fallback_response(user_message, character_id, emotional_state, stress_level)
            
    except requests.exceptions.Timeout:
        return _fallback_response(user_message, character_id, emotional_state, stress_level,
                                  reason="timeout")
    except Exception as e:
        return _fallback_response(user_message, character_id, emotional_state, stress_level,
                                  reason=str(e))


def _clean_response(text: str) -> str:
    """Clean and trim the LLM response to 1-2 sentences."""
    # Remove common LLM artifacts
    text = re.sub(r'^(AI:|Assistant:|CrewMind:)\s*', '', text, flags=re.IGNORECASE)
    text = text.strip()
    
    # Limit to 2 sentences
    sentences = re.split(r'(?<=[.!?])\s+', text)
    if len(sentences) > 2:
        text = " ".join(sentences[:2])
    
    # Trim excessive length
    if len(text) > 250:
        text = text[:247] + "..."
    
    return text


def _check_memory_recalled(response: str, memories: list) -> Optional[str]:
    """Check if the response contains a memory reference."""
    memory_phrases = [
        "you told me", "you mentioned", "you once said", "i remember when you",
        "you shared", "you said", "you talked about"
    ]
    response_lower = response.lower()
    for phrase in memory_phrases:
        if phrase in response_lower:
            return "Memory recalled in response"
    return None


# ── Fallback Rule-Based Responses ─────────────────────────────────────────


FALLBACK_RESPONSES = {
    "mother": {
        "stressed": [
            "I can hear the strain in your words, sweetheart. You don't have to hold it all in — I'm right here.",
            "Take a breath with me. You've carried hard things before and found your way through.",
            "Even the strongest people need a moment. This is yours. I love you."
        ],
        "sad": [
            "Oh my dear, it's okay to feel this way. Let yourself have this moment.",
            "I wish I could hold you right now. Know that my love reaches you even up there.",
            "Sadness is just love with nowhere to go right now. It means you care deeply."
        ],
        "fear": [
            "Fear just means your heart is still open. And that's a beautiful thing.",
            "You've faced what seemed impossible before. This feeling will pass, sweetheart.",
            "I believe in you more than you know. You are not alone in this."
        ],
        "fatigued": [
            "Rest isn't giving up — it's how you come back stronger, my dear.",
            "Your body is speaking to you. Please listen. It's okay to slow down.",
            "Even the stars need the darkness to shine. Rest now."
        ],
        "neutral": [
            "I'm always so glad when you reach out. How are you really feeling today?",
            "I think about you every day. Tell me what's been on your mind.",
            "I'm here and I'm listening. Whatever you need."
        ]
    },
    "commander": {
        "stressed": [
            "Stress is data. Acknowledge it, process it, and redirect your focus to what you can control.",
            "High-pressure environments produce high-performing crew members. You have the training.",
            "What is your next immediate controllable action? Focus there. Execute."
        ],
        "sad": [
            "Low morale is an operational factor. Acknowledge it and give yourself a defined recovery window.",
            "Every mission has difficult cycles. This is yours. It will shift.",
            "You're still on mission. Emotional health is mission-critical. Let's work through this."
        ],
        "fear": [
            "Fear is a valid operational signal. Assess the actual threat level and respond to facts.",
            "Your instincts are part of your training. Trust the process, not just the feeling.",
            "Courage isn't the absence of fear. It's doing the mission anyway."
        ],
        "fatigued": [
            "Fatigue degrades decision-making. This is an operational fact. Manage it accordingly.",
            "Rest is not a luxury on long missions — it's a system requirement. Comply.",
            "Sustained performance requires recovery cycles. This is authorized downtime."
        ],
        "neutral": [
            "Status check complete. What's on your mind?",
            "Mission logs show you've been pushing hard. How are you holding up?",
            "I'm monitoring your progress. Tell me what you need."
        ]
    },
    "friend": {
        "stressed": [
            "Hey, that sounds really heavy. I'm here — you don't have to deal with this alone.",
            "Honestly, I'd feel the same way. What can we work through together?",
            "I've got you. What's going on?"
        ],
        "sad": [
            "Aw, I'm so sorry. That genuinely sucks and you're allowed to feel it.",
            "I'm right here. You don't have to put on a brave face with me.",
            "Sometimes things are just hard. And that's okay."
        ],
        "fear": [
            "Yeah, that's a scary thing to sit with. But you're not alone in it.",
            "I get it. And I think you're braver than you know for facing it.",
            "Fear means you're paying attention. You're going to be okay."
        ],
        "fatigued": [
            "Honestly? That level of exhaustion makes complete sense given what you're dealing with.",
            "Let yourself rest without guilt. Seriously. You've earned it.",
            "Being tired isn't weakness — it just means you've been working hard."
        ],
        "neutral": [
            "Hey! So glad you reached out. What's been going on?",
            "I was thinking about you. How are things up there?",
            "What's on your mind? I'm all ears."
        ]
    },
    "sister": {
        "stressed": [
            "Okay, deep breath. You've been through harder things than this and you know it.",
            "Seriously though — you are way more capable than you're giving yourself credit for right now.",
            "Come on, I believe in you. What do you need?"
        ],
        "sad": [
            "Hey. It's okay. Let yourself feel it — you don't have to be strong all the time.",
            "I love you and I hate that you're going through this. But you've got this.",
            "You're allowed to be sad. Just don't stay there alone."
        ],
        "fear": [
            "Wait, you literally told me once that fear means you care. You said that. Remember?",
            "You're the most capable person I know. This feeling will pass.",
            "I'm not going to tell you not to be scared — but I am going to tell you that you can do it anyway."
        ],
        "fatigued": [
            "Your body isn't broken — you're just running on empty and that's completely valid.",
            "Seriously, give yourself permission to rest without beating yourself up about it.",
            "Even the best need to recharge. It's just science."
        ],
        "neutral": [
            "Hey! I was literally just thinking about you. What's going on up there?",
            "Okay spill — what's been going on? I want to know everything.",
            "I miss you. Tell me what's happening."
        ]
    },
    "father": {
        "stressed": [
            "You've been in tough spots before. You came through every one of them. This is no different.",
            "I've watched you handle hard things your whole life. Trust what I know about you.",
            "You've got more in you than you think. Always have."
        ],
        "sad": [
            "It's okay to let yourself feel this. Even the strongest people need to.",
            "I'm proud of you for reaching out. That takes strength too.",
            "This will pass. And when it does, you'll be stronger for it."
        ],
        "fear": [
            "Fear just means you're paying respect to something real. That's wisdom.",
            "You earned the right to be up there. Don't forget that.",
            "I've seen you face hard things before. You always find a way."
        ],
        "fatigued": [
            "Even the strongest people need to rest. Knowing when — that's wisdom.",
            "Take care of yourself up there. That's an order from your father.",
            "Rest isn't weakness. It's strategy."
        ],
        "neutral": [
            "Good to hear from you. I've been thinking about you. How's it going?",
            "Tell me how you're doing. The honest version.",
            "You're on my mind every day. What do you need?"
        ]
    },
    "partner": {
        "stressed": [
            "I feel it too, even from here. You are not alone in this — not for a single moment.",
            "I'm holding you in my thoughts right now. Come back to me, okay?",
            "We'll get through this together, just like everything else."
        ],
        "sad": [
            "Oh love. I wish I could hold you right now. I'm here.",
            "Missing you hurts on this end too. But knowing you'll come home keeps me going.",
            "Let yourself feel it. And then come back. I'll be here."
        ],
        "fear": [
            "I know. And I want you to know I'm holding that fear with you right now.",
            "You are the bravest person I know. And I love you completely.",
            "Whatever you're facing — face it knowing that you are deeply loved."
        ],
        "fatigued": [
            "Close your eyes for a moment and come home in your mind. I'm right here.",
            "Rest now. Dream about being home. I'll be here when you wake up.",
            "You've given so much. It's okay to take something back — even just rest."
        ],
        "neutral": [
            "I've been counting the days. How are you really doing?",
            "Seeing your message makes everything better. What's on your mind?",
            "I love you. Now tell me everything."
        ]
    }
}


def _fallback_response(user_text: str, character_id: str, emotional_state: str,
                        stress_level: float = 0.0, reason: str = "") -> dict:
    """Rule-based fallback when Ollama is not available."""
    import random
    
    char_responses = FALLBACK_RESPONSES.get(character_id, FALLBACK_RESPONSES["friend"])
    
    # Map emotional state to response category
    if stress_level > 0.65 or emotional_state in ["stressed", "angry"]:
        category = "stressed"
    elif emotional_state in ["sad", "fear", "disgust"]:
        category = emotional_state if emotional_state in char_responses else "sad"
    elif emotional_state == "fatigued":
        category = "fatigued"
    else:
        # Detect from text
        text_lower = user_text.lower()
        if any(w in text_lower for w in ["tired", "exhausted", "can't sleep", "fatigue"]):
            category = "fatigued"
        elif any(w in text_lower for w in ["scared", "afraid", "fear", "worried", "nervous"]):
            category = "fear"
        elif any(w in text_lower for w in ["sad", "depressed", "miss", "lonely", "alone"]):
            category = "sad"
        elif any(w in text_lower for w in ["stress", "overwhelm", "pressure", "hard", "difficult"]):
            category = "stressed"
        else:
            category = "neutral"
    
    responses = char_responses.get(category, char_responses["neutral"])
    response_text = random.choice(responses)
    
    return {
        "response": response_text,
        "model": "rule-based-fallback",
        "ollama_available": False,
        "memory_recalled": None,
        "character": character_id,
        "fallback_reason": reason or "Ollama not available"
    }
