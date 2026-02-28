"""Flask application factory for DevSnippets."""

from __future__ import annotations

import os
from typing import Any

from flask import Flask
from flask_cors import CORS

from models import db
from routes import api_bp


def _jdbc_to_sqlalchemy_uri(
    jdbc_url: str,
    username: str | None = None,
    password: str | None = None,
) -> str:
    """Convert JDBC Postgres URL to SQLAlchemy URL.

    Example:
        jdbc:postgresql://localhost:5432/CodeCollab
        -> postgresql+psycopg2://user:pass@localhost:5432/CodeCollab
    """
    normalized = jdbc_url.strip()
    if not normalized.startswith("jdbc:postgresql://"):
        return normalized

    host_part = normalized.replace("jdbc:postgresql://", "", 1)
    safe_username = username or ""
    safe_password = password or ""

    if safe_username and safe_password:
        return f"postgresql+psycopg2://{safe_username}:{safe_password}@{host_part}"
    if safe_username:
        return f"postgresql+psycopg2://{safe_username}@{host_part}"
    return f"postgresql+psycopg2://{host_part}"


def _resolve_database_uri() -> str:
    """Resolve DB URI from env with SQLite fallback."""
    sqlalchemy_url = os.getenv("DATABASE_URL")
    jdbc_url = os.getenv("JDBC_DATABASE_URL")
    db_username = os.getenv("DB_USERNAME")
    db_password = os.getenv("DB_PASSWORD")

    if sqlalchemy_url:
        return sqlalchemy_url

    if jdbc_url:
        return _jdbc_to_sqlalchemy_uri(jdbc_url, db_username, db_password)

    base_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(base_dir, "devsnippets.db")
    return f"sqlite:///{db_path}"


def create_app(config: dict[str, Any] | None = None) -> Flask:
    """Create and configure the Flask application."""
    app = Flask(__name__)

    app.config["SQLALCHEMY_DATABASE_URI"] = _resolve_database_uri()
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    if config:
        app.config.update(config)

    CORS(app)
    db.init_app(app)
    app.register_blueprint(api_bp, url_prefix="/api")

    with app.app_context():
        db.create_all()

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)
