import type {
  BookingRecord,
  CartSelection,
  CatalogItem,
  PolicyItem,
  SupportTicketRecord,
  User,
} from './types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response fallback
  }

  if (!res.ok) {
    const message =
      (typeof data.error === 'string' && data.error) ||
      (typeof data.detail === 'string' && data.detail) ||
      (Array.isArray(data.detail) && typeof data.detail[0]?.msg === 'string' && data.detail[0].msg) ||
      `Request failed (${res.status})`;
    const err = new Error(message) as Error & { status?: number; code?: string };
    err.status = res.status;
    if (typeof data.code === 'string') err.code = data.code;
    throw err;
  }

  return data as T;
}

export const api = {
  fetchCatalog(): Promise<{ items: CatalogItem[]; policies: PolicyItem[] }> {
    return request('/api/catalog');
  },

  register(payload: { name: string; email: string; phone: string; password: string }) {
    return request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  continueAsGuest() {
    return request<{ token: string; user: User }>('/api/auth/guest', {
      method: 'POST',
    });
  },

  fetchBookings(token: string) {
    return request<{ bookings: BookingRecord[] }>('/api/bookings', {}, token);
  },

  createBooking(
    token: string,
    payload: {
      items: CartSelection[];
      eventDate: string;
      eventTime: string;
      guestCount: number;
      venueAddress: string;
      contactName: string;
      contactPhone: string;
      contactEmail: string;
      specialRequirements: string;
    },
  ) {
    return request<{ booking: BookingRecord }>(
      '/api/bookings',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  submitSupport(
    payload: { name: string; email: string; phone: string; topic: string; message: string },
    token?: string | null,
  ) {
    return request<{ ticket: SupportTicketRecord; confirmationMessage: string }>(
      '/api/support',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  askAssistant(question: string) {
    return request<{ answer: string; source: string }>('/api/assistant', {
      method: 'POST',
      body: JSON.stringify({ question }),
    });
  },
};
