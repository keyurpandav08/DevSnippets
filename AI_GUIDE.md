# AI_GUIDE

## Initial Prompt Used

Build a single-user snippet manager named DevSnippets with Flask + SQLAlchemy backend, React hooks frontend, SQLite database, and AI code review suggestions. Keep scope local only, no auth, no real-time, no deployment, and include CRUD, analyzer endpoint, dashboard, seed data, and documentation.

## Iterations Made

1. Started with backend skeleton:
- Flask app factory
- SQLAlchemy `Snippet` model
- CRUD + analyze routes

2. Added rule-based analyzer:
- Language-aware checks
- Strongest support for Python + Java
- Score + 2-4 suggestions with line references

3. Built frontend UI:
- Routing + pages (Home, Detail, Create, Dashboard)
- Reusable components for cards/forms/filter/AI panel/chart
- Axios service abstraction

4. Polished behavior:
- Loading and error states
- Delete confirmation
- Cached AI feedback display
- Responsive styles and syntax highlighting

## Coding Standards Followed

- Python:
- PEP 8 style
- Type hints on functions
- Docstrings on all backend functions
- `try/except` with clear HTTP status handling

- React:
- Functional components + hooks only
- PropTypes for reusable components
- Error boundary for UI-level crashes
- Async calls with loading/error feedback

## How AI Was Directed

The AI was given strict constraints up front:
- Mandatory stack (Flask, SQLAlchemy, React hooks, SQLite)
- Explicitly no authentication and no deployment concerns
- Fixed endpoint contract and schema
- Required docs sections (README + AI_GUIDE)
- Required teaching notes for a junior Java developer

The best results came from highly specific instructions with:
- file/folder layout,
- exact feature list,
- clear non-goals,
- coding style requirements,
- and expected deliverables checklist.
