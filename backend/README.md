# Rainbow Events — Python FastAPI Backend

This directory provides the ready-to-run Python (FastAPI + Pydantic v2 + SQLAlchemy 2.0) backend with PostgreSQL and SQLite support.

## Folder Contents

- `main.py` — FastAPI application exposing `/api/auth/*`, `/api/catalog`, `/api/policies`, `/api/bookings`, and `/api/support`
- `schemas.py` — Pydantic v2 request/response validation schemas
- `models.py` — SQLAlchemy ORM schema models (`users`, `bookings`, `booking_items`, `support_tickets`)
- `database.py` — Database engine & session factory (defaults to SQLite; switch to PostgreSQL via `DATABASE_URL`)
- `catalog.py` — Tier A/B activities, Balloon & Flower decor packages, variants, and event policies
- `requirements.txt` — Python dependencies
- `.env.example` — Environment variable template

## Quick Start

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
uvicorn backend.main:app --reload --port 8000
```

Interactive OpenAPI docs will be available at `http://127.0.0.1:8000/docs`.

## Connecting to PostgreSQL

Set `DATABASE_URL` in `backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/rainbow_events
```

## Pointing the React Frontend at FastAPI

Set `VITE_API_BASE_URL=http://localhost:8000` in the frontend `.env` (leave empty when using the bundled Express preview server).
