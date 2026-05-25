from sqlalchemy.sql import func

from app.utils.extensions import db


class Prediction(db.Model):
    __tablename__ = "predictions"
    __table_args__ = (
        db.Index("ix_predictions_user_metric_date", "user_id", "metric_type", "prediction_date"),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    metric_type = db.Column(db.String(50), nullable=False, index=True)
    predicted_value = db.Column(db.Float, nullable=False)
    prediction_date = db.Column(db.Date, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = db.relationship("User", back_populates="predictions")
