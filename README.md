# BareDo

BareDo is a task manager built around the keyboard. You can navigate, create, edit, filter, and check off tasks without reaching for the mouse. Changes show up right away before the server confirms, and roll back on their own with a small alert if a request fails.

Try it live at [baredo.lunarblade.qzz.io](https://baredo.lunarblade.qzz.io).

## Screenshots

| Dashboard |
|-----------|
| ![Dashboard](screenshots/dashboard.png) |

| Task Detail | Command Palette |
|-------------|-----------------|
| ![Task detail](screenshots/task-detail.png) | ![Command palette](screenshots/command-palette.png) |

## Features

- Keyboard navigation: move through your list with `J` and `K`, create tasks with `C`, edit with `E`, delete with `D`, mark or unmark with `X` or `Space`, open details with `Enter`, and press `?` anytime for the shortcut guide.
- Command Palette: `Ctrl+K` (or `Cmd+K`) opens a search bar to find tasks by title, filter by priority or tags, or jump straight to an item.
- Instant updates: the list updates before the server answers, then rolls back on its own and shows an alert if the request fails.
- Saved session: if your connection drops, the app picks back up where you left off.

## Tech stack

- Backend: Python, Flask, SQLAlchemy, Pydantic, JWT, SQLite/PostgreSQL.
- Frontend: Preact, Vite, TypeScript, Ky, Zod.
- Testing and linting: Pytest, Coverage, and Ruff on the backend; Vitest, Testing Library, Playwright, and Biome on the frontend.
- Package managers: [uv](https://docs.astral.sh/uv/) for Python, [pnpm](https://pnpm.io/) for Node.

## Getting started

### Prerequisites

| Tool | Version | Why |
|---|---|---|
| Python | 3.14+ | Backend requirement (`requires-python` in `backend/pyproject.toml`) |
| [uv](https://docs.astral.sh/uv/) | latest | Python dependencies and scripts |
| Node | 26 | Frontend (Vite 8) |
| [pnpm](https://pnpm.io/) | 12.18.0 | Frontend package manager (pinned in `frontend/package.json`) |
| Docker | recent | Optional, for the Compose setup (uses an external Postgres database) |

Clone the repository first:

```bash
git clone https://github.com/MiguelAngel861/BareDo.git
cd BareDo
```

### Local development

BareDo runs as two processes during development: a Python API server and a Vite dev server for the browser. Open two terminals, one for each.

#### Backend

This server stores your tasks and handles logins. Install dependencies, copy the example env file, apply the migrations, and start it:

```bash
cd backend
uv sync
cp .env.example .env                                   # edit values if needed
uv run python -m flask --app wsgi:app db upgrade head  # creates the schema and seeds priorities
uv run python wsgi.py                                  # runs at http://localhost:5000
```

Leave this terminal running.

#### Frontend

In a second terminal, install packages and start the dev server:

```bash
cd frontend
pnpm install
pnpm dev               # runs at http://localhost:3000
```

Vite proxies API calls to the backend automatically, so you do not need to configure the backend URL locally.

### Docker Compose

If you prefer running production builds locally, you can start both services with Compose. It does not spin up a database container: copy the root `.env.example` to `.env`, set your secrets and `DATABASE_URL` pointing to an existing Postgres instance (use `host.docker.internal` if Postgres runs on your host), then run:

```bash
cp .env.example .env
docker compose up --build
```

The backend runs migrations automatically on startup via `start.sh`. Compose brings up two services:

- `api`: the Flask backend served by Gunicorn on `127.0.0.1:5000`.
- `frontend`: the production build served by Nginx on `127.0.0.1:3000`, proxying `/api` and `/health` to the backend.

Stop everything with `docker compose down`.

## API

Local base URL: `http://localhost:5000/api/v1`. In production, the backend is only reached through the frontend's Nginx proxy and is not exposed directly.

Every route declares its inputs and outputs as Pydantic schemas using `flask-openapi` and `flask-openapi-swagger`, generating an OpenAPI 3.1 spec automatically. While running locally, you can try the whole API from the browser at `http://localhost:5000/openapi/swagger` or read the raw spec at `http://localhost:5000/openapi/openapi.json`.

All routes except register, login, and health require an `Authorization: Bearer <access_token>` header.

### Authentication

Register and login return a token pair (access and refresh) along with the user profile. Passwords must be at least 8 characters and include uppercase, lowercase, a number, and a symbol (`@$!%*?&`). Register is rate-limited to 10 attempts per hour, and login to 5 per minute.

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"miguel","password":"Password123!"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"miguel","password":"Password123!"}'
```

### Tasks

Lists your tasks with pagination and filters:

```bash
curl "http://localhost:5000/api/v1/tasks?page=1&per_page=5" \
  -H "Authorization: Bearer <access_token>"
```

## Architecture

### Backend

Layered Flask application:

```
backend/app/
├── api/v1/        # HTTP routes and Pydantic schemas
├── services/      # Business logic
├── repositories/  # Data access (one base + one per domain)
├── models/        # Database models
├── core/          # Configuration (DB helpers, extensions, logging, middleware, CORS, pagination)
├── errors/        # Centralized error handling
└── utils/         # Shared helpers
```

### Frontend

Preact application organized by feature slices:

```
frontend/src/
├── app/          # Entry point, router, and layout
├── pages/        # Views
├── slices/       # One slice per domain: state, api, schemas, types, and UI
├── shared/       # Reusable UI components, HTTP client, auth session, and hooks
└── styles/       # Global CSS tokens and base styles
```

## Testing

```bash
# Backend: pytest with coverage
cd backend && uv run pytest

# Frontend: Vitest + Testing Library
cd frontend && pnpm test:run

# Frontend: Playwright end-to-end tests (starts backend and frontend automatically)
cd frontend && pnpm test:e2e
```

## Useful commands

Run `docker compose` commands from the repo root, `uv` commands from `backend/`, and `pnpm` commands from `frontend/`.

| Command | What it does |
|---|---|
| `docker compose up --build` | Start backend and frontend together |
| `docker compose down` | Stop and remove all services |
| `uv run python -m flask --app wsgi:app db upgrade head` | Apply database migrations locally |
| `uv run python wsgi.py` | Start the local backend |
| `uv run pytest` | Run backend tests |
| `uv run ruff check && uv run ruff format` | Lint and format the backend |
| `pnpm dev` | Start the frontend with hot-reload |
| `pnpm build` | Build the frontend for production |
| `pnpm lint` | Run Biome lint on the frontend |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm test:e2e` | Run Playwright end-to-end tests |

## Environment variables

### Backend

| Variable | Description |
|---|---|
| `FLASK_ENV` | Flask environment (`development` or `production`) |
| `SECRET_KEY` | Key for signing Flask session cookies (required in production) |
| `JWT_SECRET_KEY` | Key for signing login tokens (required in production) |
| `DATABASE_URL` | Database connection string (optional in dev; defaults to local SQLite) |
| `CORS_ORIGINS` | Allowed origins for CORS requests, comma-separated (required in production) |
| `RATELIMIT_STORAGE_URI` | Storage backend for rate limiting, e.g. `memory://` or Redis (required in production) |
| `PORT` | Port Gunicorn binds to in Docker (default `5000`) |
| `MAX_CONTENT_LENGTH` | Optional max request body size in bytes (default `1048576`) |
| `TEST_DATABASE_URL` | Optional database URL for running `pytest` against Postgres instead of in-memory SQLite |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL for the backend API (defaults to `/api/v1`; passed as a build arg in Docker) |

## License

[All Rights Reserved](LICENSE)
