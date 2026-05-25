from flask import Blueprint, jsonify, request

from app.services.health_service import get_user_or_none
from app.services.prediction_service import METRICS, run_prediction_for_user

predict_bp = Blueprint("predict", __name__)


@predict_bp.post("/predict/generate")
def generate_prediction():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get("user_id")
    metric_type = payload.get("metric_type", "steps")
    clear_old = payload.get("clear_old_predictions", True)

    if user_id is None:
        return jsonify({"status": "error", "message": "user_id is required"}), 400

    try:
        user_id_int = int(user_id)
    except (TypeError, ValueError):
        return jsonify({"status": "error", "message": "user_id must be an integer"}), 400

    if user_id_int <= 0:
        return jsonify({"status": "error", "message": "user_id must be a positive integer"}), 400

    if metric_type not in METRICS:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": f"metric_type must be one of: {', '.join(METRICS)}",
                }
            ),
            400,
        )

    user = get_user_or_none(user_id_int)
    if user is None:
        return jsonify({"status": "error", "message": "User not found"}), 404

    prediction_payload, prediction_message = run_prediction_for_user(
        user_id_int,
        f"predict {metric_type}",
        clear_old_predictions=bool(clear_old),
    )

    if prediction_payload is None:
        return jsonify({"status": "error", "message": prediction_message}), 400

    return (
        jsonify(
            {
                "status": "success",
                "message": prediction_message,
                **prediction_payload,
            }
        ),
        200,
    )

