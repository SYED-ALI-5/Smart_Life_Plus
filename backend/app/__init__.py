import os

from flask import Flask

from app.config.settings import config_by_name
from app.models import chat_log, health_data, prediction, user
from app.routes import register_blueprints
from app.utils.extensions import cors, db, migrate
from app.utils.error_handlers import register_error_handlers
from app.utils.logging_utils import configure_logging


def create_app(config_name: str | None = None, config_overrides: dict | None = None) -> Flask:
    """Application factory for creating Flask app instances."""
    configure_logging()
    app = Flask(__name__)

    resolved_config_name = config_name or os.getenv("FLASK_ENV", "development")
    app.config.from_object(config_by_name(resolved_config_name))
    if config_overrides:
        app.config.update(config_overrides)
    db.init_app(app)
    migrate.init_app(app, db)

    cors.init_app(
        app,
        resources={
            r"/api/*": {"origins": app.config["CORS_ORIGINS"]},
        },
    )

    register_blueprints(app)
    register_error_handlers(app)
    return app
