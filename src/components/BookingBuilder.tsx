import { Check, CheckCircle2, Copy, Loader2, Minus, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { api } from '../api';
import {
  type BookingRecord,
  type CartSelection,
  type CatalogItem,
  type User,
  formatInr,
} from '../types';

interface BookingBuilderProps {
  token: string;
  user: User;
  catalog: CatalogItem[];
  selections: CartSelection[];
  pastBookings: BookingRecord[];
  onQuantityChange: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onBrowseCatalog: (tab: 'activities' | 'decorations') => void;
  onBookingCreated: (booking: BookingRecord) => void;
}

export function BookingBuilder({
  token,
  user,
  catalog,
  selections,
  pastBookings,
  onQuantityChange,
  onRemoveItem,
  onBrowseCatalog,
  onBookingCreated,
}: BookingBuilderProps) {
  const defaultDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  };

  const [eventDate, setEventDate] = useState(defaultDate);
  const [eventTime, setEventTime] = useState('16:00');
  const [guestCount, setGuestCount] = useState(40);
  const [venueAddress, setVenueAddress] = useState('');
  const [contactName, setContactName] = useState(user.role === 'customer' ? user.name : '');
  const [contactPhone, setContactPhone] = useState(user.phone || '');
  const [contactEmail, setContactEmail] = useState(user.email || '');
  const [specialRequirements, setSpecialRequirements] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const enrichedLines = selections
    .map((sel) => {
      const item = catalog.find((c) => c.id === sel.itemId);
      if (!item) return null;
      const variant = item.variants.find((v) => v.id === sel.variantId) ?? item.variants[0];
      return {
        selection: sel,
        item,
        variant,
        lineMin: variant.priceMin * sel.quantity,
        lineMax: variant.priceMax * sel.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalMin = enrichedLines.reduce((sum, l) => sum + l.lineMin, 0);
  const totalMax = enrichedLines.reduce((sum, l) => sum + l.lineMax, 0);
  const advanceMin = Math.round(totalMin * 0.3);
  const advanceMax = Math.round(totalMax * 0.3);

  async function handleCopySummary(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { booking } = await api.createBooking(token, {
        items: selections,
        eventDate,
        eventTime,
        guestCount: Number(guestCount),
        venueAddress,
        contactName,
        contactPhone,
        contactEmail,
        specialRequirements,
      });
      setConfirmedBooking(booking);
      onBookingCreated(booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your booking request.');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-xl border border-emerald-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <span>Booking request sent to Rainbow Events team</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-900">
                We have your celebration brief
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600">
                Our coordinator will review availability and reply with your exact quote and 30%
                advance payment link within 4 business hours.
              </p>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-xs font-medium text-zinc-500">Reference ID</div>
              <div className="mt-0.5 font-mono text-lg font-semibold text-zinc-900 tabular-nums">
                {confirmedBooking.referenceId}
              </div>
            </div>
          </div>

          <div className="grid gap-6 py-6 sm:grid-cols-2 border-b border-stone-100 text-sm">
            <div>
              <div className="text-xs font-medium text-zinc-500">Schedule &amp; Guests</div>
              <div className="mt-1 font-medium text-zinc-900">
                {confirmedBooking.eventDate} at {confirmedBooking.eventTime} · {confirmedBooking.guestCount} guests
              </div>
              <div className="mt-1 text-zinc-600">{confirmedBooking.venueAddress}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-zinc-500">Primary Contact</div>
              <div className="mt-1 font-medium text-zinc-900">{confirmedBooking.contactName}</div>
              <div className="mt-1 text-zinc-600">
                {confirmedBooking.contactPhone} · {confirmedBooking.contactEmail}
              </div>
            </div>
          </div>

          <div className="py-6 border-b border-stone-100">
            <h3 className="text-sm font-semibold text-zinc-900 mb-3">Itemised Recap</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-zinc-500 border-b border-stone-200">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Package</th>
                    <th className="py-2 pr-4 font-medium">Variant</th>
                    <th className="py-2 pr-4 font-medium text-right">Qty</th>
                    <th className="py-2 font-medium text-right">Estimate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {confirmedBooking.items.map((line) => (
                    <tr key={`${line.itemId}-${line.variantId}`}>
                      <td className="py-3 pr-4 font-medium text-zinc-900">{line.name}</td>
                      <td className="py-3 pr-4 text-zinc-600">{line.variantLabel}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-zinc-700">
                        {line.quantity}
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums text-zinc-900 whitespace-nowrap">
                        {formatInr(line.lineMin)} – {formatInr(line.lineMax)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col items-end gap-1 text-sm">
              <div className="flex items-center gap-6">
                <span className="text-zinc-600">Estimated Total Range</span>
                <span className="font-mono text-base font-semibold text-zinc-900 tabular-nums">
                  {formatInr(confirmedBooking.totalMin)} – {formatInr(confirmedBooking.totalMax)}
                </span>
              </div>
              <div className="flex items-center gap-6 text-xs text-zinc-500">
                <span>Indicative 30% Advance</span>
                <span className="font-mono tabular-nums">
                  {formatInr(confirmedBooking.advanceMin)} – {formatInr(confirmedBooking.advanceMax)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-zinc-900">
                Team Handoff Message (Copy or Share)
              </h3>
              <button
                type="button"
                onClick={() => handleCopySummary(confirmedBooking.teamSummaryText)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied Summary' : 'Copy Summary'}</span>
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded-lg border border-stone-200 bg-stone-50 p-4 font-mono text-xs leading-relaxed text-zinc-800 whitespace-pre-wrap">
              {confirmedBooking.teamSummaryText}
            </pre>

            <div className="pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  onBrowseCatalog('activities');
                }}
                className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 cursor-pointer"
              >
                Plan Another Event
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Selected items summary */}
        <section className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-stone-100 pb-4">
              <h2 className="font-display text-xl font-bold text-zinc-900">Your Selection</h2>
              <span className="text-xs font-medium text-zinc-500 tabular-nums">
                {enrichedLines.reduce((acc, l) => acc + l.selection.quantity, 0)} units
              </span>
            </div>

            {enrichedLines.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-zinc-600">
                  No activities or decorations selected yet. Add packages to calculate your
                  event range.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onBrowseCatalog('activities')}
                    className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                  >
                    Browse Activities
                  </button>
                  <button
                    type="button"
                    onClick={() => onBrowseCatalog('decorations')}
                    className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-stone-50 cursor-pointer"
                  >
                    Browse Decor
                  </button>
                </div>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-stone-100">
                  {enrichedLines.map(({ item, variant, selection, lineMin, lineMax }) => (
                    <li key={item.id} className="py-4 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs text-zinc-500">{item.tier}</div>
                          <div className="font-medium text-sm text-zinc-900">{item.name}</div>
                          <div className="text-xs text-zinc-500 truncate">{variant.label}</div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1.5 text-zinc-400 hover:text-rose-600 transition cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.name}`}
                            onClick={() =>
                              onQuantityChange(item.id, Math.max(1, selection.quantity - 1))
                            }
                            className="p-1.5 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[1.75rem] text-center font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                            {selection.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.name}`}
                            onClick={() =>
                              onQuantityChange(item.id, Math.min(20, selection.quantity + 1))
                            }
                            className="p-1.5 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                          {formatInr(lineMin)} – {formatInr(lineMax)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-2 border-t border-stone-200 pt-4 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium text-zinc-700">Estimated Total Range</span>
                    <span className="font-mono text-lg font-bold text-zinc-900 tabular-nums">
                      {formatInr(totalMin)} – {formatInr(totalMax)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between text-xs text-zinc-500">
                    <span>Indicative 30% Advance</span>
                    <span className="font-mono tabular-nums">
                      {formatInr(advanceMin)} – {formatInr(advanceMax)}
                    </span>
                  </div>
                  <p className="pt-1 text-xs leading-relaxed text-zinc-500">
                    No payment is charged now. Our team confirms exact pricing after reviewing
                    venue access and custom themes.
                  </p>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Right: Event details & handoff form */}
        <section className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 space-y-5"
          >
            <div className="border-b border-stone-100 pb-4">
              <h2 className="font-display text-2xl font-bold text-zinc-900">
                Event Details &amp; Team Handoff
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Share your date, venue, and contact details so our coordinators can prepare your
                booking confirmation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="bk-date" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Event Date
                </label>
                <input
                  id="bk-date"
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              <div>
                <label htmlFor="bk-time" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Start Time
                </label>
                <input
                  id="bk-time"
                  type="time"
                  required
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              <div>
                <label htmlFor="bk-guests" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Expected Guests
                </label>
                <input
                  id="bk-guests"
                  type="number"
                  min={5}
                  max={2000}
                  required
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none tabular-nums focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bk-venue" className="block text-sm font-medium text-zinc-800 mb-1.5">
                Venue Address &amp; Landmark
              </label>
              <input
                id="bk-venue"
                type="text"
                required
                minLength={8}
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
                placeholder="Clubhouse Lawn, Palm Meadows, Whitefield, Bengaluru"
                className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="bk-name" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Contact Name
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Rohan Mehta"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              <div>
                <label htmlFor="bk-phone" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              <div>
                <label htmlFor="bk-email" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Email Address
                </label>
                <input
                  id="bk-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="rohan@example.com"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bk-notes" className="block text-sm font-medium text-zinc-800 mb-1.5">
                Special Requirements <span className="text-zinc-400 font-normal">(optional)</span>
              </label>
              <textarea
                id="bk-notes"
                rows={3}
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="Colour palette preferences, lift/terrace access notes, kids age group, or backdrop wording..."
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
              disabled={submitting || enrichedLines.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Send Booking Request to Team</span>
            </button>
          </form>
        </section>
      </div>

      {/* Previous bookings in current session / account */}
      {pastBookings.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-display text-xl font-bold text-zinc-900">
            Submitted Booking Requests
          </h3>
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Reference ID</th>
                  <th className="px-5 py-3 font-medium">Event Date</th>
                  <th className="px-5 py-3 font-medium">Packages</th>
                  <th className="px-5 py-3 font-medium text-right">Estimate Range</th>
                  <th className="px-5 py-3 font-medium text-right">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {pastBookings.map((booking) => (
                  <tr key={booking.referenceId}>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                      {booking.referenceId}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-700 whitespace-nowrap">
                      {booking.eventDate} · {booking.eventTime}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600">
                      {booking.items.length} item{booking.items.length === 1 ? '' : 's'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                      {formatInr(booking.totalMin)} – {formatInr(booking.totalMax)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleCopySummary(booking.teamSummaryText)}
                        className="text-xs font-medium text-rose-700 hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Copy Brief
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
