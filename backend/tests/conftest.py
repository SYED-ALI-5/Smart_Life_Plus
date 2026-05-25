from datetime import date

import pytest

from app import create_app
from app.models.health_data import HealthData
from app.models.prediction import Prediction
from app.models.user import User
from app.utils.extensions import db


@pytest.fixture()
def app():
    flask_app = create_app(
        "testing",
        config_overrides={
            "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
            "TESTING": True,
        },
    )

    with flask_app.app_context():
        db.create_all()
        user = User(name="Test User", email="test@example.com", password_hash="hashed")
        db.session.add(user)
        db.session.commit()
        yield flask_app
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def seed_health_data(app):
    with app.app_context():
        entries = [
            HealthData(user_id=1, steps=4000, sleep=6.0, calories=2000, mood=3, date_recorded=date(2026, 4, 10)),
            HealthData(user_id=1, steps=6000, sleep=7.0, calories=2100, mood=4, date_recorded=date(2026, 4, 11)),
        ]
        db.session.add_all(entries)
        db.session.commit()


@pytest.fixture()
def seed_predictions(app):
    with app.app_context():
        rows = [
            Prediction(
                user_id=1,
                metric_type="sleep",
                predicted_value=7.1,
                prediction_date=date(2026, 4, 18),
            ),
            Prediction(
                user_id=1,
                metric_type="steps",
                predicted_value=7200,
                prediction_date=date(2026, 4, 17),
            ),
        ]
        db.session.add_all(rows)
        db.session.commit()
