from __future__ import annotations

import logging

from sqlalchemy.exc import SQLAlchemyError

from app.models.chat_log import ChatLog
from app.models.health_data import HealthData
from app.services.conversation_manager import conversation_manager
from app.services.entity_extraction_service import extract_health_entities
from app.services.health_service import get_user_or_none
from app.services.intent_service import detect_intent
from app.services.prediction_service import run_prediction_for_user
from app.services.recommendation_service import build_recommendations
from app.utils.extensions import db

logger = logging.getLogger(__name__)


def process_chatbot_message(user_id: int, message: str) -> tuple[dict[str, object], int]:
    try:
        user = get_user_or_none(user_id)
        if user is None:
            return {"response": "User not found.", "type": "normal"}, 404

        intent_result = detect_intent(message)
        intent = str(intent_result["intent"])
        entities = extract_health_entities(message)
        has_entities = any(value is not None for value in entities.values())

        if intent == "data_entry" or has_entities or conversation_manager.has_active_session(user_id):
            state_result = conversation_manager.handle_message(user_id, message)
            if state_result["status"] == "error":
                return {"response": str(state_result["message"]), "type": "normal"}, 500
            return {
                "response": str(state_result["message"]),
                "type": "data_collection",
                "status": state_result.get("status"),
                "missing_fields": state_result.get("missing_fields", []),
                "collected_data": state_result.get("collected_data", {}),
                "saved_data": state_result.get("data"),
            }, 200

        if intent == "ask_prediction":
            prediction_payload, prediction_message = run_prediction_for_user(user_id, message)
            _save_chat_log(user_id, message, prediction_message)
            response_type = "prediction" if prediction_payload else "normal"
            return {
                "response": prediction_message,
                "type": response_type,
                "prediction": prediction_payload,
            }, 200

        if intent == "ask_insight":
            insight_message = _build_insight_response(user_id)
            _save_chat_log(user_id, message, insight_message)
            return {"response": insight_message, "type": "normal"}, 200

        if intent == "help":
            help_message = (
                "You can share daily health data like steps, sleep, calories, and mood; "
                "ask for insights from your history; or request a prediction."
            )
            _save_chat_log(user_id, message, help_message)
            return {"response": help_message, "type": "normal"}, 200

        greeting_message = "Hi! I can collect your health data, answer basic insights, and provide predictions."
        _save_chat_log(user_id, message, greeting_message)
        return {"response": greeting_message, "type": "normal"}, 200
    except Exception as error:
        logger.exception("Chatbot processing failed for user %s: %s", user_id, error)
        return {"response": "I ran into an issue. Please try again.", "type": "normal"}, 500


def _build_insight_response(user_id: int) -> str:
    recent_rows = (
        HealthData.query.filter_by(user_id=user_id)
        .order_by(HealthData.date_recorded.desc())
        .limit(7)
        .all()
    )
    if not recent_rows:
        return "I do not have enough health data yet. Please add your daily records first."

    avg_steps = round(sum(row.steps for row in recent_rows) / len(recent_rows))
    avg_sleep = round(sum(row.sleep for row in recent_rows) / len(recent_rows), 2)
    avg_calories = round(sum(row.calories for row in recent_rows) / len(recent_rows), 2)
    avg_mood = round(sum(row.mood for row in recent_rows) / len(recent_rows), 2)
    recommendations = build_recommendations(recent_rows)

    latest = recent_rows[0]
    recommendation_text = " ".join(f"- {item}" for item in recommendations)
    return (
        f"Latest entry on {latest.date_recorded.isoformat()}: steps={latest.steps}, sleep={latest.sleep}, "
        f"calories={latest.calories}, mood={latest.mood}. "
        f"7-day averages: steps={avg_steps}, sleep={avg_sleep}, calories={avg_calories}, mood={avg_mood}. "
        f"Recommendations: {recommendation_text}"
    )


def _save_chat_log(user_id: int, user_message: str, bot_response: str) -> None:
    try:
        log = ChatLog(user_id=user_id, user_message=user_message, bot_response=bot_response)
        db.session.add(log)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
