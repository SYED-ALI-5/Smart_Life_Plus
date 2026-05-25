from sqlalchemy.sql import func

from app.utils.extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now(), nullable=False)

    health_data = db.relationship(
        "HealthData",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy=True,
    )
    predictions = db.relationship(
        "Prediction",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy=True,
    )
    chat_logs = db.relationship(
        "ChatLog",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy=True,
    )
