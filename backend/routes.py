"""API routes for snippets and analysis."""

from __future__ import annotations

import json
from typing import Any

from flask import Blueprint, jsonify, request
from sqlalchemy import or_

from ai_analyzer import analyze_code
from models import Snippet, db

api_bp = Blueprint("api", __name__)
ALLOWED_LANGUAGES = {"python", "java", "javascript", "sql"}


def _validate_payload(payload: dict[str, Any], partial: bool = False) -> tuple[dict[str, str], int] | None:
    """Validate incoming snippet payload."""
    title = payload.get("title")
    code_content = payload.get("code_content")
    language = payload.get("language")

    if not partial or title is not None:
        if not isinstance(title, str) or not title.strip():
            return {"error": "title is required"}, 400

    if not partial or code_content is not None:
        if not isinstance(code_content, str) or not code_content.strip():
            return {"error": "code_content is required"}, 400

    if not partial or language is not None:
        if language not in ALLOWED_LANGUAGES:
            return {"error": f"language must be one of {sorted(ALLOWED_LANGUAGES)}"}, 400

    return None


@api_bp.get("/snippets")
def list_snippets() -> Any:
    """List snippets with optional language filter and text search."""
    try:
        language = request.args.get("language")
        search = request.args.get("search")

        query = Snippet.query

        if language:
            query = query.filter(Snippet.language == language.lower())

        if search:
            pattern = f"%{search}%"
            query = query.filter(
                or_(
                    Snippet.title.ilike(pattern),
                    Snippet.description.ilike(pattern),
                )
            )

        snippets = query.order_by(Snippet.updated_at.desc()).all()
        return jsonify([snippet.to_dict() for snippet in snippets]), 200
    except Exception as exc:  # pragma: no cover - defensive runtime handler
        return jsonify({"error": f"Failed to list snippets: {exc}"}), 500


@api_bp.post("/snippets")
def create_snippet() -> Any:
    """Create a new snippet."""
    try:
        payload = request.get_json(silent=True) or {}
        validation_error = _validate_payload(payload, partial=False)
        if validation_error:
            return jsonify(validation_error[0]), validation_error[1]

        snippet = Snippet(
            title=payload["title"].strip(),
            description=payload.get("description", "").strip() or None,
            code_content=payload["code_content"],
            language=payload["language"].lower(),
        )
        db.session.add(snippet)
        db.session.commit()
        return jsonify(snippet.to_dict()), 201
    except Exception as exc:  # pragma: no cover - defensive runtime handler
        db.session.rollback()
        return jsonify({"error": f"Failed to create snippet: {exc}"}), 500


@api_bp.get("/snippets/<int:snippet_id>")
def get_snippet(snippet_id: int) -> Any:
    """Fetch a single snippet by id."""
    try:
        snippet = Snippet.query.get(snippet_id)
        if not snippet:
            return jsonify({"error": "Snippet not found"}), 404
        return jsonify(snippet.to_dict()), 200
    except Exception as exc:  # pragma: no cover - defensive runtime handler
        return jsonify({"error": f"Failed to fetch snippet: {exc}"}), 500


@api_bp.put("/snippets/<int:snippet_id>")
def update_snippet(snippet_id: int) -> Any:
    """Update an existing snippet."""
    try:
        snippet = Snippet.query.get(snippet_id)
        if not snippet:
            return jsonify({"error": "Snippet not found"}), 404

        payload = request.get_json(silent=True) or {}
        validation_error = _validate_payload(payload, partial=True)
        if validation_error:
            return jsonify(validation_error[0]), validation_error[1]

        if "title" in payload:
            snippet.title = payload["title"].strip()
        if "description" in payload:
            snippet.description = payload.get("description", "").strip() or None
        if "code_content" in payload:
            snippet.code_content = payload["code_content"]
        if "language" in payload:
            snippet.language = payload["language"].lower()

        db.session.commit()
        return jsonify(snippet.to_dict()), 200
    except Exception as exc:  # pragma: no cover - defensive runtime handler
        db.session.rollback()
        return jsonify({"error": f"Failed to update snippet: {exc}"}), 500


@api_bp.delete("/snippets/<int:snippet_id>")
def delete_snippet(snippet_id: int) -> Any:
    """Delete a snippet by id."""
    try:
        snippet = Snippet.query.get(snippet_id)
        if not snippet:
            return jsonify({"error": "Snippet not found"}), 404

        db.session.delete(snippet)
        db.session.commit()
        return jsonify({"message": "Snippet deleted"}), 200
    except Exception as exc:  # pragma: no cover - defensive runtime handler
        db.session.rollback()
        return jsonify({"error": f"Failed to delete snippet: {exc}"}), 500


@api_bp.post("/snippets/<int:snippet_id>/analyze")
def analyze_snippet(snippet_id: int) -> Any:
    """Analyze snippet code and cache score/feedback."""
    snippet = Snippet.query.get(snippet_id)
    if not snippet:
        return jsonify({"error": "Snippet not found"}), 404

    try:
        analysis = analyze_code(snippet.code_content, snippet.language)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except RuntimeError as exc:
        return jsonify({"error": f"Failed to analyze snippet: {exc}"}), 502
    except Exception as exc:  # pragma: no cover - defensive runtime handler
        return jsonify({"error": f"Failed to analyze snippet: {exc}"}), 500

    try:
        snippet.ai_score = int(analysis["score"])
        snippet.ai_feedback = json.dumps(analysis)
        db.session.commit()
    except Exception as exc:  # pragma: no cover - defensive runtime handler
        db.session.rollback()
        return jsonify({"error": f"Failed to save analysis: {exc}"}), 500

    return (
        jsonify(
            {
                "snippet_id": snippet.id,
                "score": snippet.ai_score,
                "summary": analysis["summary"],
                "suggestions": analysis["suggestions"],
            }
        ),
        200,
    )
