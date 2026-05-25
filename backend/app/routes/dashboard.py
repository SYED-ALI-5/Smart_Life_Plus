import logging

from flask import Blueprint, jsonify, request

from app.services.dashboard_service import get_dashboard_data
from app.services.health_service import get_user_or_none

dashboard_bp = Blueprint("dashboard", __name__)
logger = logging.getLogger(__name__)


@dashboard_bp.get("/dashboard/data")
def dashboard_data():
    user_id_raw = request.args.get("user_id")
    if not user_id_raw:
        return jsonify({"status": "error", "message": "user_id is required"}), 400

    try:
        user_id = int(user_id_raw)
    except ValueError:
        return jsonify({"status": "error", "message": "user_id must be an integer"}), 400

    if user_id <= 0:
        return jsonify({"status": "error", "message": "user_id must be a positive integer"}), 400

    user = get_user_or_none(user_id)
    if user is None:
        return jsonify({"status": "error", "message": "User not found"}), 404

    try:
        payload = get_dashboard_data(user_id)
        return jsonify(payload), 200
    except Exception as error:
        logger.exception("Dashboard data fetch failed for user_id=%s: %s", user_id, error)
        return jsonify({"status": "error", "message": "Could not fetch dashboard data"}), 500
