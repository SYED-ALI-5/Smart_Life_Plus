from flask import Blueprint, jsonify, request

from app.services.health_service import get_health_history, get_user_or_none, parse_date, upsert_health_data

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health_check():
    return jsonify({"status": "ok", "message": "SmartLifePlus backend is running"}), 200


@health_bp.post("/health/add")
def add_health_data():
    payload = request.get_json(silent=True) or {}
    required_fields = ["user_id", "steps", "sleep", "calories", "mood"]
    missing_fields = [field for field in required_fields if field not in payload]
    if missing_fields:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Missing required fields",
                    "errors": missing_fields,
                }
            ),
            400,
        )

    try:
        user_id = int(payload["user_id"])
        steps = int(payload["steps"])
        sleep = float(payload["sleep"])
        calories = float(payload["calories"])
        mood = int(payload["mood"])
        date_recorded = parse_date(payload.get("date_recorded"))
    except ValueError as exc:
        return jsonify({"status": "error", "message": f"Invalid input format: {exc}"}), 400

    if user_id <= 0:
        return jsonify({"status": "error", "message": "user_id must be a positive integer"}), 400
    if not (0 <= steps <= 50000):
        return jsonify({"status": "error", "message": "steps must be between 0 and 50000"}), 400
    if not (0 <= sleep <= 24):
        return jsonify({"status": "error", "message": "sleep must be between 0 and 24"}), 400
    if not (0 <= calories <= 10000):
        return jsonify({"status": "error", "message": "calories must be between 0 and 10000"}), 400
    if not (1 <= mood <= 5):
        return jsonify({"status": "error", "message": "mood must be between 1 and 5"}), 400

    user = get_user_or_none(user_id)
    if user is None:
        return jsonify({"status": "error", "message": "User not found"}), 404

    record, created = upsert_health_data(
        user_id=user_id,
        steps=steps,
        sleep=sleep,
        calories=calories,
        mood=mood,
        date_recorded=date_recorded,
    )

    return (
        jsonify(
            {
                "status": "success",
                "message": "Health data created" if created else "Health data updated",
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
        ),
        201 if created else 200,
    )


@health_bp.get("/health/history")
def health_history():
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

    records = get_health_history(user_id)
    return (
        jsonify(
            {
                "status": "success",
                "message": "Health history fetched successfully",
                "data": [
                    {
                        "id": record.id,
                        "user_id": record.user_id,
                        "steps": record.steps,
                        "sleep": record.sleep,
                        "calories": record.calories,
                        "mood": record.mood,
                        "date_recorded": record.date_recorded.isoformat(),
                    }
                    for record in records
                ],
            }
        ),
        200,
    )
