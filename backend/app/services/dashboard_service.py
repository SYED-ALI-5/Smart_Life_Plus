from __future__ import annotations

from app.models.health_data import HealthData
from app.models.prediction import Prediction


def get_dashboard_data(user_id: int) -> dict[str, list[dict[str, int | float | str]]]:
    health_rows = (
        HealthData.query.with_entities(
            HealthData.id,
            HealthData.user_id,
            HealthData.steps,
            HealthData.sleep,
            HealthData.calories,
            HealthData.mood,
            HealthData.date_recorded,
        )
        .filter(HealthData.user_id == user_id)
        .order_by(HealthData.date_recorded.asc(), HealthData.id.asc())
        .all()
    )

    prediction_rows = (
        Prediction.query.with_entities(
            Prediction.id,
            Prediction.user_id,
            Prediction.metric_type,
            Prediction.predicted_value,
            Prediction.prediction_date,
        )
        .filter(Prediction.user_id == user_id)
        .order_by(Prediction.prediction_date.asc(), Prediction.metric_type.asc(), Prediction.id.asc())
        .all()
    )

    return {
        "health": [
            {
                "id": row.id,
                "user_id": row.user_id,
                "steps": row.steps,
                "sleep": row.sleep,
                "calories": row.calories,
                "mood": row.mood,
                "date_recorded": row.date_recorded.isoformat(),
            }
            for row in health_rows
        ],
        "predictions": [
            {
                "id": row.id,
                "user_id": row.user_id,
                "metric_type": row.metric_type,
                "predicted_value": row.predicted_value,
                "prediction_date": row.prediction_date.isoformat(),
            }
            for row in prediction_rows
        ],
    }
