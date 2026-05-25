from __future__ import annotations

from datetime import datetime, timedelta, timezone

import jwt
from werkzeug.security import check_password_hash, generate_password_hash

from app.models.user import User
from app.utils.extensions import db


def create_user(name: str, email: str, password: str) -> User:
    existing = User.query.filter_by(email=email).first()
    if existing:
        raise ValueError("Email already registered")

    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
    )
    db.session.add(user)
    db.session.commit()
    return user


def authenticate_user(email: str, password: str) -> User | None:
    user = User.query.filter_by(email=email).first()
    if not user:
        return None
    if not check_password_hash(user.password_hash, password):
        return None
    return user


def generate_jwt(user: User, secret_key: str, expires_in_hours: int = 24) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=expires_in_hours)).timestamp()),
    }
    return jwt.encode(payload, secret_key, algorithm="HS256")


def serialize_user(user: User) -> dict[str, object]:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


def update_user(user_id: int, name: str | None = None, email: str | None = None) -> User:
    user = User.query.get(user_id)
    if not user:
        raise ValueError("User not found")

    if email:
        existing = User.query.filter(User.email == email, User.id != user_id).first()
        if existing:
            raise ValueError("Email already in use")

    if name:
        user.name = name
    if email:
        user.email = email

    db.session.commit()
    return user
