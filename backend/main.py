"""Rainbow Events FastAPI backend — auth, catalog, bookings, and customer care."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .catalog import CATALOG_BY_ID, CATALOG_ITEMS, POLICIES
from .database import get_db, init_db
from .models import Booking, BookingItem, SupportTicket, User
from .schemas import (
    AuthResponse,
    CreateBookingRequest,
    LoginRequest,
    RegisterRequest,
    SupportRequest,
    UserResponse,
)

load_dotenv()

SESSION_SECRET = os.getenv("SESSION_SECRET") or secrets.token_hex(32)
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if origin.strip()
]


def _hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt.encode("utf-8"), n=16384, r=8, p=1)
    return f"{salt}:{digest.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt, expected_hex = stored_hash.split(":", 1)
    except ValueError:
        return False
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt.encode("utf-8"), n=16384, r=8, p=1)
    return hmac.compare_digest(digest, bytes.fromhex(expected_hex))


def _sign_token(user_id: str, role: str, ttl_seconds: int = 7 * 86400) -> str:
    payload = {"sub": user_id, "role": role, "exp": int(time.time()) + ttl_seconds}
    encoded = base64.urlsafe_b64encode(json.dumps(payload).encode("utf-8")).rstrip(b"=").decode("ascii")
    sig = hmac.new(SESSION_SECRET.encode("utf-8"), encoded.encode("ascii"), hashlib.sha256).digest()
    sig_b64 = base64.urlsafe_b64encode(sig).rstrip(b"=").decode("ascii")
    return f"{encoded}.{sig_b64}"


def _verify_token(token: str) -> dict[str, Any] | None:
    parts = token.split(".")
    if len(parts) != 2:
        return None
    encoded, sig = parts
    expected_sig = hmac.new(SESSION_SECRET.encode("utf-8"), encoded.encode("ascii"), hashlib.sha256).digest()
    expected_b64 = base64.urlsafe_b64encode(expected_sig).rstrip(b"=").decode("ascii")
    if not hmac.compare_digest(sig, expected_b64):
        return None
    padded = encoded + "=" * (-len(encoded) % 4)
    try:
        payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
    except (ValueError, json.JSONDecodeError):
        return None
    if int(time.time()) > int(payload.get("exp", 0)):
        return None
    return payload


def _serialize_user(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email or "",
        phone=user.phone,
        role="guest" if user.role == "guest" else "customer",
        createdAt=user.created_at.isoformat(),
    )


def _format_inr(amount: int) -> str:
    return f"₹{amount:,}"


def _build_team_summary(booking_data: dict[str, Any]) -> str:
    activities = [
        f"  • {i['name']} ({i['variantLabel']}) × {i['quantity']} — {_format_inr(i['lineMin'])}–{_format_inr(i['lineMax'])}"
        for i in booking_data["items"]
        if i["category"] == "activity"
    ]
    decorations = [
        f"  • {i['name']} ({i['variantLabel']}) × {i['quantity']} — {_format_inr(i['lineMin'])}–{_format_inr(i['lineMax'])}"
        for i in booking_data["items"]
        if i["category"] == "decoration"
    ]
    lines = [
        "RAINBOW EVENTS — BOOKING REQUEST",
        f"Reference ID: {booking_data['referenceId']}",
        f"Submitted: {datetime.now(timezone.utc).strftime('%d %b %Y, %H:%M UTC')}",
        "",
        "EVENT DETAILS",
        f"Date: {booking_data['eventDate']} | Start Time: {booking_data['eventTime']}",
        f"Expected Guests: {booking_data['guestCount']}",
        f"Venue: {booking_data['venueAddress']}",
        "",
        "CLIENT CONTACT",
        f"Name: {booking_data['contactName']}",
        f"Phone: {booking_data['contactPhone']}",
        f"Email: {booking_data['contactEmail']}",
    ]
    if activities:
        lines.extend(["", "SELECTED ACTIVITIES", *activities])
    if decorations:
        lines.extend(["", "SELECTED DECORATIONS", *decorations])
    lines.extend([
        "",
        f"ESTIMATED TOTAL: {_format_inr(booking_data['totalMin'])} – {_format_inr(booking_data['totalMax'])}",
        f"EST. 30% ADVANCE: {_format_inr(booking_data['advanceMin'])} – {_format_inr(booking_data['advanceMax'])}",
    ])
    if booking_data["specialRequirements"].strip():
        lines.extend(["", "SPECIAL REQUIREMENTS", booking_data["specialRequirements"].strip()])
    lines.extend(["", "Note: Final pricing confirmed upon theme review & venue inspection."])
    return "\n".join(lines)


def _serialize_booking(booking: Booking) -> dict[str, Any]:
    return {
        "referenceId": booking.reference_id,
        "userId": booking.user_id,
        "createdAt": booking.created_at.isoformat(),
        "status": booking.status,
        "eventDate": booking.event_date,
        "eventTime": booking.event_time,
        "guestCount": booking.guest_count,
        "venueAddress": booking.venue_address,
        "contactName": booking.contact_name,
        "contactPhone": booking.contact_phone,
        "contactEmail": booking.contact_email,
        "specialRequirements": booking.special_requirements,
        "items": [
            {
                "itemId": item.item_id,
                "name": item.name,
                "category": item.category,
                "tier": item.tier,
                "variantId": item.variant_id,
                "variantLabel": item.variant_label,
                "quantity": item.quantity,
                "unitMin": item.unit_min,
                "unitMax": item.unit_max,
                "lineMin": item.line_min,
                "lineMax": item.line_max,
            }
            for item in booking.items
        ],
        "totalMin": booking.total_min,
        "totalMax": booking.total_max,
        "advanceMin": booking.advance_min,
        "advanceMax": booking.advance_max,
        "teamSummaryText": booking.team_summary_text,
    }


def _get_current_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")
    payload = _verify_token(authorization[7:].strip())
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired or invalid.")
    user = db.get(User, payload["sub"])
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account not found.")
    return user


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Rainbow Events API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "rainbow-events-fastapi"}


@app.get("/api/catalog")
def get_catalog(
    category: str | None = Query(default=None),
    tier: str | None = Query(default=None),
) -> dict[str, Any]:
    items = CATALOG_ITEMS
    if category in {"activity", "decoration"}:
        items = [i for i in items if i["category"] == category]
    if tier:
        items = [i for i in items if i["tier"].lower() == tier.lower()]
    return {"items": items, "policies": POLICIES}


@app.get("/api/policies")
def get_policies() -> dict[str, Any]:
    return {"policies": POLICIES}


@app.post("/api/auth/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> AuthResponse:
    email = payload.email.lower().strip()
    existing = db.execute(select(User).where(User.email == email)).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists.")

    user = User(
        id=f"usr_{secrets.token_hex(8)}",
        name=payload.name.strip(),
        email=email,
        phone=payload.phone.strip(),
        role="customer",
        password_hash=_hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = _sign_token(user.id, user.role)
    return AuthResponse(token=token, user=_serialize_user(user))


@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> AuthResponse:
    email = payload.email.lower().strip()
    user = db.execute(select(User).where(User.email == email)).scalar_one_or_none()
    if not user or not user.password_hash or not _verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")
    token = _sign_token(user.id, user.role)
    return AuthResponse(token=token, user=_serialize_user(user))


@app.post("/api/auth/guest", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def guest_session(db: Session = Depends(get_db)) -> AuthResponse:
    user = User(
        id=f"gst_{secrets.token_hex(6)}",
        name="Guest Planner",
        email=None,
        phone="",
        role="guest",
        password_hash=None,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = _sign_token(user.id, "guest", ttl_seconds=86400)
    return AuthResponse(token=token, user=_serialize_user(user))


@app.get("/api/auth/me")
def get_me(user: User = Depends(_get_current_user)) -> dict[str, Any]:
    return {"user": _serialize_user(user)}


@app.get("/api/bookings")
def list_bookings(
    user: User = Depends(_get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    stmt = (
        select(Booking)
        .options(selectinload(Booking.items))
        .where(Booking.user_id == user.id)
        .order_by(Booking.created_at.desc())
    )
    rows = db.execute(stmt).scalars().all()
    return {"bookings": [_serialize_booking(row) for row in rows]}


@app.post("/api/bookings", status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: CreateBookingRequest,
    user: User = Depends(_get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    resolved_lines: list[dict[str, Any]] = []
    for selection in payload.items:
        catalog_item = CATALOG_BY_ID.get(selection.itemId)
        if not catalog_item:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unknown catalog item: {selection.itemId}",
            )
        variant = next(
            (v for v in catalog_item["variants"] if v["id"] == selection.variantId),
            catalog_item["variants"][0],
        )
        unit_min = int(variant["priceMin"])
        unit_max = int(variant["priceMax"])
        resolved_lines.append({
            "itemId": catalog_item["id"],
            "name": catalog_item["name"],
            "category": catalog_item["category"],
            "tier": catalog_item["tier"],
            "variantId": variant["id"],
            "variantLabel": variant["label"],
            "quantity": selection.quantity,
            "unitMin": unit_min,
            "unitMax": unit_max,
            "lineMin": unit_min * selection.quantity,
            "lineMax": unit_max * selection.quantity,
        })

    total_min = sum(line["lineMin"] for line in resolved_lines)
    total_max = sum(line["lineMax"] for line in resolved_lines)
    advance_min = round(total_min * 0.3)
    advance_max = round(total_max * 0.3)

    date_tag = payload.eventDate.replace("-", "")[2:]
    reference_id = f"RBE-{date_tag}-{secrets.token_hex(2).upper()}"
    summary_text = _build_team_summary({
        "referenceId": reference_id,
        "eventDate": payload.eventDate,
        "eventTime": payload.eventTime,
        "guestCount": payload.guestCount,
        "venueAddress": payload.venueAddress.strip(),
        "contactName": payload.contactName.strip(),
        "contactPhone": payload.contactPhone.strip(),
        "contactEmail": payload.contactEmail.strip(),
        "specialRequirements": payload.specialRequirements.strip(),
        "items": resolved_lines,
        "totalMin": total_min,
        "totalMax": total_max,
        "advanceMin": advance_min,
        "advanceMax": advance_max,
    })

    booking = Booking(
        reference_id=reference_id,
        user_id=user.id,
        status="pending_review",
        event_date=payload.eventDate,
        event_time=payload.eventTime,
        guest_count=payload.guestCount,
        venue_address=payload.venueAddress.strip(),
        contact_name=payload.contactName.strip(),
        contact_phone=payload.contactPhone.strip(),
        contact_email=str(payload.contactEmail).strip(),
        special_requirements=payload.specialRequirements.strip(),
        total_min=total_min,
        total_max=total_max,
        advance_min=advance_min,
        advance_max=advance_max,
        team_summary_text=summary_text,
        items=[
            BookingItem(
                item_id=line["itemId"],
                name=line["name"],
                category=line["category"],
                tier=line["tier"],
                variant_id=line["variantId"],
                variant_label=line["variantLabel"],
                quantity=line["quantity"],
                unit_min=line["unitMin"],
                unit_max=line["unitMax"],
                line_min=line["lineMin"],
                line_max=line["lineMax"],
            )
            for line in resolved_lines
        ],
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return {"booking": _serialize_booking(booking)}


@app.post("/api/support", status_code=status.HTTP_201_CREATED)
def submit_support_ticket(
    payload: SupportRequest,
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    user_id: str | None = None
    if authorization and authorization.startswith("Bearer "):
        token_payload = _verify_token(authorization[7:].strip())
        if token_payload:
            user_id = str(token_payload.get("sub"))

    ticket = SupportTicket(
        ticket_id=f"SUP-{secrets.token_hex(3).upper()}",
        user_id=user_id,
        name=payload.name.strip(),
        email=str(payload.email).strip(),
        phone=payload.phone.strip(),
        topic=payload.topic.strip(),
        message=payload.message.strip(),
        status="open",
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return {
        "ticket": {
            "ticketId": ticket.ticket_id,
            "userId": ticket.user_id,
            "name": ticket.name,
            "email": ticket.email,
            "phone": ticket.phone,
            "topic": ticket.topic,
            "message": ticket.message,
            "createdAt": ticket.created_at.isoformat(),
            "status": ticket.status,
        },
        "confirmationMessage": "Our customer care team has received your inquiry and will reply within 2 business hours.",
    }
