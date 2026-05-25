from __future__ import annotations

import re
from dataclasses import dataclass

from app.services.intent_classifier import get_intent_classifier


INTENTS = ["greeting", "data_entry", "ask_prediction", "ask_insight", "help", "unknown"]


@dataclass
class IntentResult:
    intent: str
    confidence: float
    source: str

    def to_dict(self) -> dict[str, str | float]:
        return {
            "intent": self.intent,
            "confidence": round(self.confidence, 4),
            "source": self.source,
        }


def detect_intent(message: str) -> dict[str, str | float]:
    try:
        classifier = get_intent_classifier()
        intent, confidence = classifier.predict(message)
        return {"intent": intent, "confidence": confidence, "source": "ml"}
    except Exception:
        normalized = message.strip().lower()
        if any(word in normalized for word in ["hi", "hello", "hey", "good morning", "salam"]):
            return {"intent": "greeting", "confidence": 0.5, "source": "fallback"}
        if any(word in normalized for word in ["predict", "forecast", "future", "tomorrow"]):
            return {"intent": "ask_prediction", "confidence": 0.5, "source": "fallback"}
        if any(word in normalized for word in ["insight", "trend", "analyze", "summary"]):
            return {"intent": "ask_insight", "confidence": 0.5, "source": "fallback"}
        if any(word in normalized for word in ["help", "how to", "what can you do"]):
            return {"intent": "help", "confidence": 0.5, "source": "fallback"}
        if any(word in normalized for word in ["add", "log", "record", "steps", "sleep", "calories", "mood"]):
            return {"intent": "data_entry", "confidence": 0.5, "source": "fallback"}
        return {"intent": "unknown", "confidence": 0.0, "source": "fallback"}
