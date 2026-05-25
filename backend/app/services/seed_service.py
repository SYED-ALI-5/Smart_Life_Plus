from datetime import datetime, timedelta
import random
from werkzeug.security import generate_password_hash

from app.models.user import User
from app.models.health_data import HealthData
from app.models.prediction import Prediction
from app.models.chat_log import ChatLog
from app.utils.extensions import db


def seed_database() -> dict[str, int]:
    db.session.query(ChatLog).delete()
    db.session.query(Prediction).delete()
    db.session.query(HealthData).delete()
    db.session.query(User).delete()
    db.session.commit()

    users = [
        create_user("John Doe", "john@example.com", "password123"),
        create_user("Jane Smith", "jane@example.com", "password123"),
        create_user("Bob Wilson", "bob@example.com", "password123"),
    ]

    for user in users:
        seed_health_data(user, days=30)
        seed_predictions(user)
        seed_chat_logs(user)

    db.session.commit()

    return {
        "users": len(users),
        "health_data": HealthData.query.count(),
        "predictions": Prediction.query.count(),
        "chat_logs": ChatLog.query.count(),
    }


def create_user(name: str, email: str, password: str) -> User:
    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
    )
    db.session.add(user)
    db.session.flush()
    return user


def seed_health_data(user: User, days: int = 30) -> None:
    base_date = datetime.now().date() - timedelta(days=days)
    metrics = [
        ("steps", 3000, 15000, 100),
        ("sleep", 4.0, 10.0, 0.5),
        ("calories", 1500, 3500, 50),
        ("mood", 1, 10, 1),
    ]

    for i in range(days):
        date = base_date + timedelta(days=i)
        steps = random.randint(3000, 15000)
        sleep = round(random.uniform(4.0, 10.0), 1)
        calories = random.randint(1500, 3500)
        mood = random.randint(1, 10)

        health_data = HealthData(
            user_id=user.id,
            steps=steps,
            sleep=sleep,
            calories=calories,
            mood=mood,
            date_recorded=date,
        )
        db.session.add(health_data)


def seed_predictions(user: User) -> None:
    metric_types = ["steps", "sleep", "calories", "mood"]
    base_date = datetime.now().date()

    for metric in metric_types:
        for i in range(1, 8):
            pred_date = base_date + timedelta(days=i)
            if metric == "steps":
                value = random.randint(5000, 12000)
            elif metric == "sleep":
                value = round(random.uniform(5.0, 9.0), 1)
            elif metric == "calories":
                value = random.randint(1800, 3000)
            else:
                value = random.randint(3, 9)

            prediction = Prediction(
                user_id=user.id,
                metric_type=metric,
                predicted_value=value,
                prediction_date=pred_date,
            )
            db.session.add(prediction)


def seed_chat_logs(user: User) -> None:
    conversations = [
        ("How was my sleep last week?", "Your sleep averaged 7.2 hours per night last week, which is within the healthy range."),
        ("What's my step goal for today?", "Your recommended step goal today is 10,000 steps based on your activity trends."),
        ("How can I improve my mood?", "Regular exercise, proper sleep, and healthy eating can help improve your mood."),
        ("What's my calorie intake?", "Your average calorie intake is around 2,200 calories per day."),
    ]

    base_time = datetime.now() - timedelta(hours=len(conversations))

    for i, (user_msg, bot_resp) in enumerate(conversations):
        chat_log = ChatLog(
            user_id=user.id,
            user_message=user_msg,
            bot_response=bot_resp,
            timestamp=base_time + timedelta(hours=i),
        )
        db.session.add(chat_log)