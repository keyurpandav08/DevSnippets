"""AI code analyzer using Gemini via OpenAI-compatible API."""

from __future__ import annotations

import json
import os
from typing import Any

from openai import OpenAI

MODEL_NAME = "gemini-2.5-flash"
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"


def _build_system_prompt() -> str:
    """Return the system prompt used for code review."""
    return (
        "You are a senior code reviewer. Analyze the user code and return JSON only.\n"
        "Response JSON schema:\n"
        "{\n"
        '  "score": integer from 1 to 10,\n'
        '  "summary": "short summary, max 2 sentences",\n'
        '  "suggestions": [\n'
        "    {\n"
        '      "line": integer,\n'
        '      "message": "what is wrong",\n'
        '      "improvement": "how to improve"\n'
        "    }\n"
        "  ]\n"
        "}\n"
        "Constraints: return 2 to 4 suggestions, specific and practical."
    )


def _normalize_response(payload: dict[str, Any]) -> dict[str, Any]:
    """Validate and normalize AI response payload."""
    score = int(payload.get("score", 5))
    score = max(1, min(10, score))
    summary = str(payload.get("summary", "AI analysis completed.")).strip()

    raw_suggestions = payload.get("suggestions", [])
    suggestions: list[dict[str, Any]] = []

    if isinstance(raw_suggestions, list):
        for item in raw_suggestions[:4]:
            if not isinstance(item, dict):
                continue
            try:
                line = max(1, int(item.get("line", 1)))
            except Exception:
                line = 1
            suggestions.append(
                {
                    "line": line,
                    "message": str(item.get("message", "Issue found.")).strip(),
                    "improvement": str(item.get("improvement", "Refactor this section.")).strip(),
                }
            )

    if len(suggestions) == 0:
        suggestions = [
            {
                "line": 1,
                "message": "AI returned no usable suggestions.",
                "improvement": "Retry analysis with a complete snippet.",
            },
            {
                "line": 1,
                "message": "Add tests around edge cases.",
                "improvement": "Create one happy-path and one failure-path test.",
            },
        ]
    elif len(suggestions) == 1:
        suggestions.append(
            {
                "line": 1,
                "message": "Add one more targeted improvement item.",
                "improvement": "Focus on readability or error handling.",
            }
        )

    return {
        "score": score,
        "summary": summary,
        "suggestions": suggestions,
    }


def analyze_code(code: str, language: str) -> dict[str, Any]:
    """Analyze snippet code with OpenAI and return structured feedback.

    Args:
        code: Snippet code content.
        language: Snippet language.

    Returns:
        A dictionary with score, summary, and suggestions.

    Raises:
        ValueError: If the API key is missing.
        RuntimeError: If the AI request fails or returns invalid JSON.
    """
    # Keep backward compatibility with older project setup.
    api_key = os.getenv("AI_API_KEY") or os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("AI_API_KEY is missing. Set it before running code analysis.")

    client = OpenAI(api_key=api_key, base_url=GEMINI_BASE_URL)
    user_prompt = f"Language: {language}\nCode:\n```{language}\n{code}\n```"

    try:
        response = client.chat.completions.create(
            model=MODEL_NAME,
            temperature=0.2,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": _build_system_prompt()},
                {"role": "user", "content": user_prompt},
            ],
        )
    except Exception as exc:
        raise RuntimeError(f"AI request failed: {exc}") from exc

    content = response.choices[0].message.content if response.choices else None
    if not content:
        raise RuntimeError("AI returned an empty response.")

    try:
        payload = json.loads(content)
    except Exception as exc:
        raise RuntimeError(f"AI returned invalid JSON: {exc}") from exc

    return _normalize_response(payload)
