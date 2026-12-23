# Rainbow Events — Full-Stack Event Management & Booking Platform

## Architecture Overview

- **`src/` (React + Vite + Tailwind CSS v4)**: Vibrant, portfolio-ready event management frontend with:
  - Split-screen Login / Registration / Guest-Continue flow
  - Activities Catalog (Tier A: ₹6,000–₹8,000, Tier B: ₹3,000–₹6,000) with variant selectors & quantity steppers
  - Decorations Gallery (Balloon & Flower Decor: ₹8,000–₹25,000)
  - Live Booking Builder, Team Handoff Summary, Confirmation screen & booking reference history
  - Policies Accordion & Customer Care messaging form
  - AI Text & Voice Assistant drawer (backed by server-side Gemini via `/api/assistant`, with Web Speech API voice input/read-aloud and instant catalog/policy lookup fallback)
- **`server.ts` & `server/` (Express Preview Server)**: Powers the live AI Studio full-stack preview on port 3000 with identical REST endpoints, `scrypt` password hashing, HMAC bearer tokens, server-side price recalculation, and the Gemini assistant proxy route.
- **`backend/` (Python FastAPI + Pydantic v2 + SQLAlchemy 2.0)**: Ready-to-run standalone Python backend with PostgreSQL/SQLite-ready ORM models (`users`, `bookings`, `booking_items`, `support_tickets`), Pydantic validation, and REST endpoints matching the React frontend contract.

## Running with the Standalone FastAPI Backend

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
uvicorn backend.main:app --reload --port 8000
```

Then point the React frontend at FastAPI by setting `VITE_API_BASE_URL=http://localhost:8000` in `.env` (leave empty to use the bundled Express server).
