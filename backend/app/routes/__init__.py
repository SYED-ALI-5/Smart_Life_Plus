from flask import Flask

from app.routes.auth import auth_bp
from app.routes.chatbot import chatbot_bp
from app.routes.dashboard import dashboard_bp
from app.routes.health import health_bp
from app.routes.predict import predict_bp


def register_blueprints(app: Flask) -> None:
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(chatbot_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")
    app.register_blueprint(predict_bp, url_prefix="/api")
