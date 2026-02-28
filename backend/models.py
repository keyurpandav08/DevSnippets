"""Database models for DevSnippets."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Snippet(db.Model):
    """Snippet record stored in SQLite."""

    __tablename__ = "snippets"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    code_content = db.Column(db.Text, nullable=False)
    language = db.Column(db.String(50), nullable=False)
    ai_score = db.Column(db.Integer, nullable=True)
    ai_feedback = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    def to_dict(self) -> dict[str, Any]:
        """Serialize snippet for API responses."""
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "code_content": self.code_content,
            "language": self.language,
            "ai_score": self.ai_score,
            "ai_feedback": self.ai_feedback,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
