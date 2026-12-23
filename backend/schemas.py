"""Pydantic v2 request and response validation schemas for Rainbow Events."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=24)
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    role: Literal["customer", "guest"]
    createdAt: str


class AuthResponse(BaseModel):
    token: str
    user: UserResponse


class BookingLineSelection(BaseModel):
    itemId: str = Field(..., min_length=2, max_length=64)
    variantId: str = Field(..., min_length=2, max_length=64)
    quantity: int = Field(..., ge=1, le=20)


class CreateBookingRequest(BaseModel):
    items: list[BookingLineSelection] = Field(..., min_length=1, max_length=30)
    eventDate: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    eventTime: str = Field(..., min_length=2, max_length=24)
    guestCount: int = Field(..., ge=5, le=2000)
    venueAddress: str = Field(..., min_length=8, max_length=500)
    contactName: str = Field(..., min_length=2, max_length=120)
    contactPhone: str = Field(..., min_length=8, max_length=24)
    contactEmail: EmailStr
    specialRequirements: str = Field(default="", max_length=1200)

    @field_validator("contactPhone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        cleaned = value.strip()
        if not re.match(r"^[+\d\s()-]{8,20}$", cleaned):
            raise ValueError("Please provide a valid phone number.")
        return cleaned


class BookingLineResponse(BaseModel):
    itemId: str
    name: str
    category: Literal["activity", "decoration"]
    tier: str
    variantId: str
    variantLabel: str
    quantity: int
    unitMin: int
    unitMax: int
    lineMin: int
    lineMax: int


class BookingResponse(BaseModel):
    referenceId: str
    userId: str
    createdAt: str
    status: Literal["pending_review"]
    eventDate: str
    eventTime: str
    guestCount: int
    venueAddress: str
    contactName: str
    contactPhone: str
    contactEmail: str
    specialRequirements: str
    items: list[BookingLineResponse]
    totalMin: int
    totalMax: int
    advanceMin: int
    advanceMax: int
    teamSummaryText: str


class SupportRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=24)
    topic: str = Field(default="General Inquiry", max_length=80)
    message: str = Field(..., min_length=10, max_length=1500)


class SupportTicketResponse(BaseModel):
    ticketId: str
    userId: str | None
    name: str
    email: str
    phone: str
    topic: str
    message: str
    createdAt: str
    status: Literal["open"]
