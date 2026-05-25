from __future__ import annotations

from datetime import datetime
import logging
from pathlib import Path
import pickle

import pandas as pd
from sqlalchemy.exc import SQLAlchemyError
from app.models.health_data import HealthData
from app.models.prediction import Prediction
from app.utils.extensions import db
try:
    from prophet import Prophet
except ImportError:  # pragma: no cover
    Prophet = None

logger = logging.getLogger(__name__)

METRICS = ["steps", "sleep", "calories", "mood"]
MIN_RECORDS = 7
FORECAST_DAYS = 7

LOW_RECORDS_THRESHOLD = 3

GLOBAL_MODEL_PATH = Path(__file__).parent.parent.parent / "models" / "global_prophet_models.pkl"

_global_models = None


def _load_global_models() -> dict | None:
    global _global_models
    if _global_models is None and GLOBAL_MODEL_PATH.exists():
        with open(GLOBAL_MODEL_PATH, "rb") as f:
            _global_models = pickle.load(f)
    return _global_models


def _calculate_confidence(record_count: int) -> tuple[str, float]:
    if record_count >= 7:
        return "high", 0.9
    elif record_count >= 3:
        return "medium", 0.6
    else:
        return "low", 0.3


def detect_metric_type(message: str) -> str:
    lowered = message.lower()
    for metric in METRICS:
        if metric in lowered:
            return metric
    return "steps"


def run_prediction_for_user(
    user_id: int, message: str, clear_old_predictions: bool = True
) -> tuple[dict[str, object] | None, str]:
    metric_type = detect_metric_type(message)
    if Prophet is None:
        return None, "Prediction module is unavailable because Prophet is not installed."

    history_rows = (
        HealthData.query.filter_by(user_id=user_id)
        .order_by(HealthData.date_recorded.asc())
        .all()
    )

    record_count = len(history_rows)
    confidence_level, confidence_score = _calculate_confidence(record_count)

    if record_count < LOW_RECORDS_THRESHOLD:
        return _run_global_prediction(user_id, metric_type, clear_old_predictions)

    training_frame = _build_training_frame(history_rows, metric_type)
    model = Prophet(daily_seasonality=True)
    model.fit(training_frame)

    future_frame = model.make_future_dataframe(periods=FORECAST_DAYS, freq="D")
    forecast_frame = model.predict(future_frame).tail(FORECAST_DAYS)

    if clear_old_predictions:
        _clear_existing_predictions(user_id, metric_type)

    try:
        structured_predictions = _format_and_store_predictions(
            user_id, metric_type, forecast_frame, confidence_level, confidence_score
        )
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        logger.exception("Prediction persistence failed for user %s", user_id)
        return None, "I could not store prediction data right now. Please try again."

    summary_text = (
        f"Generated a {FORECAST_DAYS}-day forecast for {metric_type} "
        f"(confidence: {confidence_level}). "
        f"Next day prediction: {structured_predictions[0]['predicted_value']} on {structured_predictions[0]['prediction_date']}."
    )
    return {
        "metric_type": metric_type,
        "records_used": record_count,
        "confidence": confidence_level,
        "confidence_score": confidence_score,
        "predictions": structured_predictions,
    }, summary_text


def _run_global_prediction(
    user_id: int, metric_type: str, clear_old_predictions: bool
) -> tuple[dict[str, object] | None, str]:
    global_models = _load_global_models()
    if global_models is None:
        return None, "Prediction system not ready. Please add more health data."

    model = global_models["models"][metric_type]
    future_frame = model.make_future_dataframe(periods=FORECAST_DAYS, freq="D")
    forecast_frame = model.predict(future_frame).tail(FORECAST_DAYS)

    if clear_old_predictions:
        _clear_existing_predictions(user_id, metric_type)

    confidence_level = "low"
    confidence_score = 0.3

    try:
        structured_predictions = _format_and_store_predictions(
            user_id, metric_type, forecast_frame, confidence_level, confidence_score
        )
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        logger.exception("Prediction persistence failed for user %s", user_id)
        return None, "I could not store prediction data right now. Please try again."

    summary_text = (
        f"Based on population data (new user). Confidence: low. "
        f"Next day prediction: {structured_predictions[0]['predicted_value']} on {structured_predictions[0]['prediction_date']}."
    )
    return {
        "metric_type": metric_type,
        "records_used": 0,
        "confidence": confidence_level,
        "confidence_score": confidence_score,
        "predictions": structured_predictions,
    }, summary_text


def _build_training_frame(history_rows: list[HealthData], metric_type: str) -> pd.DataFrame:
    rows = [
        {
            "ds": datetime.combine(row.date_recorded, datetime.min.time()),
            "y": float(getattr(row, metric_type)),
        }
        for row in history_rows
    ]
    return pd.DataFrame(rows, columns=["ds", "y"])


def _format_and_store_predictions(
    user_id: int,
    metric_type: str,
    forecast_frame: pd.DataFrame,
    confidence_level: str,
    confidence_score: float,
) -> list[dict[str, str | float]]:
    structured_predictions: list[dict[str, str | float]] = []

    for _, row in forecast_frame.iterrows():
        prediction_date = row["ds"].date()
        predicted_value = float(row["yhat"])
        if metric_type in {"steps", "mood"}:
            predicted_value = round(predicted_value)
        else:
            predicted_value = round(predicted_value, 2)

        prediction_record = Prediction(
            user_id=user_id,
            metric_type=metric_type,
            predicted_value=predicted_value,
            prediction_date=prediction_date,
        )
        db.session.add(prediction_record)

        structured_predictions.append(
            {
                "prediction_date": prediction_date.isoformat(),
                "predicted_value": predicted_value,
                "confidence": confidence_level,
            }
        )

    return structured_predictions


def _clear_existing_predictions(user_id: int, metric_type: str) -> None:
    (
        Prediction.query.filter_by(user_id=user_id, metric_type=metric_type)
        .delete(synchronize_session=False)
    )
