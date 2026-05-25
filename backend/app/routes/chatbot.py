import logging

from flask import Blueprint, jsonify, request

from app.services.chatbot_service import process_chatbot_message

chatbot_bp = Blueprint("chatbot", __name__)
logger = logging.getLogger(__name__)


@chatbot_bp.post("/chatbot/message")
def handle_chatbot_message():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get("user_id")
    message = payload.get("message", "")

    if user_id is None:
        return jsonify({"status": "error", "message": "user_id is required"}), 400
    if not isinstance(message, str) or not message.strip():
        return jsonify({"status": "error", "message": "message is required"}), 400

    try:
        normalized_user_id = int(user_id)
    except (TypeError, ValueError):
        return jsonify({"status": "error", "message": "user_id must be an integer"}), 400

    if normalized_user_id <= 0:
        return jsonify({"status": "error", "message": "user_id must be a positive integer"}), 400

    logger.info("Chatbot request received for user_id=%s", normalized_user_id)
    result, status_code = process_chatbot_message(normalized_user_id, message.strip())
    return jsonify(result), status_code


@chatbot_bp.post("/chat/message")
def handle_legacy_chat_message():
    return handle_chatbot_message()
