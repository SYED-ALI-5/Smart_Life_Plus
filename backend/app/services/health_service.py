from datetime import date, datetime

from sqlalchemy.exc import SQLAlchemyError

from app.models.health_data import HealthData
from app.models.user import User
from app.utils.extensions import db


def parse_date(date_value: str | None) -> date:
    if not date_value:
        return date.today()
    return datetime.strptime(date_value, "%Y-%m-%d").date()


def upsert_health_data(
    user_id: int,
    steps: int,
    sleep: float,
    calories: float,
    mood: int,
    date_recorded: date,
) -> tuple[HealthData, bool]:
    try:
        record = HealthData.query.filter_by(user_id=user_id, date_recorded=date_recorded).first()
        created = record is None

        if created:
            record = HealthData(
                user_id=user_id,
                steps=steps,
                sleep=sleep,
                calories=calories,
                mood=mood,
                date_recorded=date_recorded,
            )
            db.session.add(record)
        else:
            record.steps = steps
            record.sleep = sleep
            record.calories = calories
            record.mood = mood

        db.session.commit()
        return record, created
    except SQLAlchemyError as error:
        db.session.rollback()
        raise RuntimeError("Failed to save health data") from error


def get_user_or_none(user_id: int) -> User | None:
    return User.query.get(user_id)


def get_health_history(user_id: int) -> list[HealthData]:
    return (
        HealthData.query.filter_by(user_id=user_id)
        .order_by(HealthData.date_recorded.desc(), HealthData.id.desc())
        .all()
    )
