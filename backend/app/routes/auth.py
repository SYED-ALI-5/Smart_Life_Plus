from flask import Blueprint, current_app, jsonify, request

from app.services.auth_service import authenticate_user, create_user, generate_jwt, serialize_user, update_user

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/auth/register")
def register():
    payload = request.get_json(silent=True) or {}
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not name or not email or not password:
        return jsonify({"status": "error", "message": "name, email, and password are required"}), 400

    try:
        user = create_user(name=name, email=email, password=password)
    except ValueError as exc:
        return jsonify({"status": "error", "message": str(exc)}), 400

    token = generate_jwt(user, current_app.config["SECRET_KEY"])
    return (
        jsonify(
            {
                "status": "success",
                "message": "Registration successful",
                "user": serialize_user(user),
                "token": token,
            }
        ),
        201,
    )


@auth_bp.post("/auth/login")
def login():
    payload = request.get_json(silent=True) or {}
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not email or not password:
        return jsonify({"status": "error", "message": "email and password are required"}), 400

    user = authenticate_user(email=email, password=password)
    if not user:
        return jsonify({"status": "error", "message": "Invalid email or password"}), 401

    token = generate_jwt(user, current_app.config["SECRET_KEY"])
    return jsonify({"status": "success", "message": "Login successful", "user": serialize_user(user), "token": token}), 200


@auth_bp.put("/auth/profile")
def update_profile():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get("user_id")
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()

    if not user_id:
        return jsonify({"status": "error", "message": "user_id is required"}), 400

    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        return jsonify({"status": "error", "message": "Invalid user_id"}), 400

    if not name and not email:
        return jsonify({"status": "error", "message": "At least one field (name or email) is required"}), 400

    try:
        user = update_user(user_id=user_id, name=name if name else None, email=email if email else None)
    except ValueError as exc:
        return jsonify({"status": "error", "message": str(exc)}), 400

    return jsonify({"status": "success", "message": "Profile updated successfully", "user": serialize_user(user)}), 200

