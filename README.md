<div align="center">
<img width="1200" height="475" alt="GHBanner" src="dashboard1.png" />
</div>

# Rainbow Events — Full-Stack Event Management & Booking Platform

## Architecture Overview

- **`src/` (React + Vite + Tailwind CSS v4)**: Vibrant, portfolio-ready event management frontend with:
  - Split-screen Login / Registration / Guest-Continue flow
  - Activities Catalog  with variant selectors & quantity steppers
  - Decorations Gallery 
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
