import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { api } from '../api';
import type { SupportTicketRecord, User } from '../types';

interface SupportViewProps {
  token: string | null;
  user: User;
}

const TOPICS = [
  'Package Customisation',
  'Availability Check',
  'Corporate / School Event',
  'Rescheduling / Billing',
  'General Inquiry',
];

export function SupportView({ token, user }: SupportViewProps) {
  const [name, setName] = useState(user.role === 'customer' ? user.name : '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<{ record: SupportTicketRecord; note: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.submitSupport({ name, email, phone, topic, message }, token);
      setTicket({ record: res.ticket, note: res.confirmationMessage });
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      <section className="lg:col-span-5 space-y-6">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-900">
            Customer Care
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Questions about venue sizing, colour matching, custom craft counts, or multi-day
            celebrations? Speak directly with our event desk.
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white divide-y divide-stone-100">
          <div className="flex items-start gap-3.5 p-5">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="text-xs font-medium text-zinc-500">Event Desk Phone &amp; WhatsApp</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                +91 80 4812 9400
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="text-xs font-medium text-zinc-500">Support Email</div>
              <div className="mt-0.5 text-sm font-semibold text-zinc-900">
                care@rainbowevents.in
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="text-xs font-medium text-zinc-500">Working Hours</div>
              <div className="mt-0.5 text-sm text-zinc-800">
                Monday – Sunday, 9:00 AM to 8:30 PM IST
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="text-xs font-medium text-zinc-500">Design Studio</div>
              <div className="mt-0.5 text-sm text-zinc-800">
                12th Main, Indiranagar, Bengaluru 560038
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lg:col-span-7">
        <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <h3 className="font-display text-xl font-bold text-zinc-900">
            Message Customer Care
          </h3>
          <p className="mt-1 text-sm text-zinc-600">
            Typical response time is under 2 business hours.
          </p>

          {ticket && (
            <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                <span>Ticket {ticket.record.ticketId} received</span>
              </div>
              <p className="mt-1 text-emerald-800">{ticket.note}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sup-name" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Your Name
                </label>
                <input
                  id="sup-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Nair"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              <div>
                <label htmlFor="sup-email" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Email Address
                </label>
                <input
                  id="sup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@example.com"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sup-phone" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Phone Number <span className="text-zinc-400 font-normal">(optional)</span>
                </label>
                <input
                  id="sup-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              <div>
                <label htmlFor="sup-topic" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Topic
                </label>
                <select
                  id="sup-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="sup-message" className="block text-sm font-medium text-zinc-800 mb-1.5">
                How can we help?
              </label>
              <textarea
                id="sup-message"
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your event date, preferred theme, or question..."
                className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Send Message</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
