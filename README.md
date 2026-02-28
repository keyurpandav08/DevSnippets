# DevSnippets

DevSnippets is a local, single-user code snippet manager built for fast snippet CRUD and lightweight AI-style code review suggestions. It is designed for learning and assessment use, with zero-config SQLite storage and a simple React + Flask architecture.

## Tech Stack

- Backend: Python, Flask, SQLAlchemy, Flask-CORS
- Frontend: React (functional components + hooks), React Router
- Database: SQLite (default) or PostgreSQL (optional override)
- Charts: Recharts
- Syntax Highlighting: react-syntax-highlighter
- AI Review: OpenAI API (single provider)

## Setup Instructions

1. Clone/open the project directory.
2. Backend setup:
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python seed.py
flask --app app run
```
Optional: run with PostgreSQL instead of SQLite (your local DB):
```bash
# Windows PowerShell
$env:JDBC_DATABASE_URL="jdbc:postgresql://localhost:5432/CodeCollab"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="admin"
python seed.py
flask --app app run
```
Notes:
- If `JDBC_DATABASE_URL` is set, backend uses PostgreSQL.
- If not set, backend falls back to local SQLite file (`backend/devsnippets.db`).
Enable AI-powered analysis:
```bash
# Windows PowerShell
$env:AI_API_KEY="your_gemini_api_key_here"
```
If `AI_API_KEY` is missing, analyze endpoint returns a clear error.
3. Frontend setup (new terminal):
```bash
cd frontend
npm install
npm start
```
4. Open `http://localhost:3000`.

## API Endpoints

- `GET /api/snippets?language=python&search=loop`
- `POST /api/snippets`
- `GET /api/snippets/<id>`
- `PUT /api/snippets/<id>`
- `DELETE /api/snippets/<id>`
- `POST /api/snippets/<id>/analyze`

## Architecture Decisions

1. SQLite (default):
- Zero configuration and single-file storage (`backend/devsnippets.db`)
- Great for local demos/assessments
- Easy reset by deleting DB file or re-running `python seed.py`

2. PostgreSQL (optional local override):
- Supported via env vars: `JDBC_DATABASE_URL`, `DB_USERNAME`, `DB_PASSWORD`
- Useful when you want stronger DB parity with production-style relational systems

3. No authentication:
- Scope is intentionally single-user
- Keeps focus on snippet workflows and AI review
- JWT/session auth can be added later without changing core data model

4. AI approach:
- Single provider: Gemini API (`gemini-2.5-flash`) via OpenAI-compatible endpoint
- `ai_analyzer.py` sends code + language with a strict JSON prompt
- AI returns:
  - score (1-10)
  - short summary
  - 2-4 suggestions with line and improvement text
- Results are saved in DB (`ai_score`, `ai_feedback`) after each analysis

5. State management:
- React hooks only (`useState`, `useEffect`, `useMemo`)
- No Redux (overkill for this scope)
- Simple props flow between pages and reusable components

## Project Structure

```text
backend/
  app.py
  models.py
  routes.py
  ai_analyzer.py
  seed.py
  requirements.txt
frontend/
  public/index.html
  src/
    components/
    pages/
    services/api.js
    App.js
    index.js
    styles.css
  package.json
```

## AI Usage During Development

- AI was used as a structured coding assistant to scaffold files, enforce constraints, and keep consistency between backend and frontend contracts.
- Effective prompts were explicit about: required stack, no-auth scope, exact endpoints, docstrings/type hints, hooks-only React, and documentation sections.

## AI Review Demo

1. Create/open a snippet in the UI, then click `Analyze Code`.
2. The backend route `POST /api/snippets/<id>/analyze` runs:
- Gemini analysis if `AI_API_KEY` is configured
- Returns clear error if key is missing or AI request fails
3. Example response:
```json
{
  "snippet_id": 2,
  "score": 5,
  "summary": "Code has correctness and maintainability issues.",
  "suggestions": [
    {
      "line": 4,
      "message": "String comparison with == compares references, not values.",
      "category": "bug_risk",
      "improvement": "Use \"admin\".equals(role).",
      "severity": "high"
    }
  ]
}
```

## Future Extensions

- Add JWT auth + per-user snippets
- Snippet sharing links/collaboration
- More language analyzers (Go, C#, TypeScript)
- Export snippets to GitHub Gist/repositories

## Learning Notes (Java Developer Friendly)

### Python specifics

1. `if __name__ == "__main__":`
- Like a Java `main` entry check.
- Python files can be imported as modules or run directly.
- The block runs only when file is executed directly, not when imported.

2. Decorators (`@app.route`) vs Java annotations
- Java annotations are metadata consumed by frameworks.
- Python decorators are executable wrappers that modify/register functions.
- `@app.route("/x")` actively registers function as a route handler.

3. Comprehensions vs Streams
- Python list comprehension: concise transformation/filter syntax.
- Java Streams: more explicit pipeline with types/operators.
- Same goal, but Python version is usually shorter and direct.

4. Dynamic typing
- Helps with speed of prototyping and less boilerplate.
- Dangerous when assumptions are wrong at runtime.
- Mitigate with type hints, validation, and tests.

### Flask vs Spring Boot

1. No dependency injection container by default
- Use application factory (`create_app`) and modular files (`routes.py`, `models.py`) for structure.
- Pass shared dependencies through module imports and factory setup.

2. Global app context vs request scope
- Flask has app context/request context managed per request.
- Access globals via `request`, `current_app`, `g` when needed.
- Simpler than Spring bean scopes, but easier to misuse if over-globalized.

3. SQLAlchemy session management
- `db.session` is unit-of-work per request style.
- Commit on success, rollback on failure.
- Similar to transaction boundaries in JPA/Hibernate service methods.

### React for Java developers

1. JSX vs JSP
- JSX is syntax for composing component trees with JavaScript logic.
- Unlike JSP, rendering is client-side reactive and component-based.

2. `useEffect`
- Think of it like lifecycle hooks (`@PostConstruct` / `@PreDestroy`) tied to dependencies.
- Run side effects after render; cleanup runs before re-run/unmount.

3. Async state updates
- `setState` is batched and async-like in behavior.
- Similar mental model to eventual updates in async Java flows.
- Do not read updated state immediately after setting it in same tick.

### JavaScript gotchas

- Always prefer `===` over `==` to avoid implicit coercion.
- Prefer arrow functions for predictable `this` behavior.
- `undefined` means “not assigned”; `null` means “intentionally empty”.
