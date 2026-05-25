from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date

from sqlalchemy.exc import SQLAlchemyError

from app.models.chat_log import ChatLog
from app.services.entity_extraction_service import extract_health_entities
from app.services.health_service import get_user_or_none, upsert_health_data
from app.utils.extensions import db

HEALTH_FIELDS = ["steps", "sleep", "calories", "mood"]

FIELD_PROMPTS = {
    "steps": "How many steps did you walk today?",
    "sleep": "How many hours did you sleep?",
    "calories": "How many calories did you consume?",
    "mood": "What is your mood today on a scale of 1 to 5?",
}


@dataclass
class ConversationState:
    user_id: int
    date_recorded: date = field(default_factory=date.today)
    values: dict[str, int | float | None] = field(
        default_factory=lambda: {
            "steps": None,
            "sleep": None,
            "calories": None,
            "mood": None,
        }
    )

    @property
    def missing_fields(self) -> list[str]:
        return [field_name for field_name in HEALTH_FIELDS if self.values[field_name] is None]


class ConversationManager:
    """Simple in-memory session manager for multi-step health data collection."""

    def __init__(self) -> None:
        self._sessions: dict[int, ConversationState] = {}

    def has_active_session(self, user_id: int) -> bool:
        return user_id in self._sessions

    def handle_message(self, user_id: int, message: str) -> dict[str, object]:
        user = get_user_or_none(user_id)
        if user is None:
            return {"status": "error", "message": "User not found"}

        state = self._sessions.get(user_id)
        if state is None:
            state = ConversationState(user_id=user_id)
            self._sessions[user_id] = state

        extracted = extract_health_entities(message)
        self._merge_entities(state, extracted)

        if state.missing_fields:
            next_field = state.missing_fields[0]
            response = {
                "status": "incomplete",
                "message": FIELD_PROMPTS[next_field],
                "missing_fields": state.missing_fields,
                "collected_data": state.values,
            }
            self._save_chat_log(user_id, message, response["message"])
            return response

        try:
            record, created = upsert_health_data(
                user_id=user_id,
                steps=int(state.values["steps"]),
                sleep=float(state.values["sleep"]),
                calories=float(state.values["calories"]),
                mood=int(state.values["mood"]),
                date_recorded=state.date_recorded,
            )
        except RuntimeError:
            return {"status": "error", "message": "Could not save health data. Please try again."}

        completion_message = "Health data saved successfully." if created else "Health data updated successfully."
        response = {
            "status": "complete",
            "message": completion_message,
            "data": {
                "id": record.id,
                "user_id": record.user_id,
                "steps": record.steps,
                "sleep": record.sleep,
                "calories": record.calories,
                "mood": record.mood,
                "date_recorded": record.date_recorded.isoformat(),
            },
        }
        self._save_chat_log(user_id, message, completion_message)
        self._sessions.pop(user_id, None)
        return response

    def _merge_entities(self, state: ConversationState, extracted: dict[str, int | float | None]) -> None:
        for field_name in HEALTH_FIELDS:
            incoming_value = extracted.get(field_name)
            if incoming_value is None:
                continue
            if self._is_valid(field_name, incoming_value):
                state.values[field_name] = incoming_value

    @staticmethod
    def _is_valid(field_name: str, value: int | float) -> bool:
        if field_name == "steps":
            return 0 <= int(value) <= 50000
        if field_name == "sleep":
            return 0 <= float(value) <= 24
        if field_name == "calories":
            return 0 <= float(value) <= 10000
        if field_name == "mood":
            return 1 <= int(value) <= 5
        return False

    @staticmethod
    def _save_chat_log(user_id: int, user_message: str, bot_response: str) -> None:
        try:
            log = ChatLog(user_id=user_id, user_message=user_message, bot_response=bot_response)
            db.session.add(log)
            db.session.commit()
        except SQLAlchemyError:
            db.session.rollback()


conversation_manager = ConversationManager()
