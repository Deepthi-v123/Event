import { ArrowRight, Loader2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { api } from '../api';
import type { User } from '../types';

interface AuthScreenProps {
  onAuthenticated: (token: string, user: User) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, phone, password });
      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGuest() {
    setError(null);
    setGuestLoading(true);
    try {
      const result = await api.continueAsGuest();
      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start a guest session.');
    } finally {
      setGuestLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FCFCFA] flex flex-col">
      <div className="rainbow-hairline h-1 w-full shrink-0" aria-hidden="true" />

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left editorial showcase */}
        <section className="relative hidden lg:flex lg:col-span-7 flex-col justify-between overflow-hidden bg-zinc-900">
          <img
            src="/src/assets/images/hero_rainbow_celebration_1798026748413.jpg"
            alt="Outdoor garden celebration decorated by Rainbow Events with organic balloon arch and floral tables"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/35 to-zinc-950/25"
            aria-hidden="true"
          />

          <div className="relative z-10 p-10">
            <span className="font-display text-2xl font-bold tracking-tight text-white">
              Rainbow Events
            </span>
          </div>

          <div className="relative z-10 p-10 max-w-xl">
            <h1 className="font-display text-4xl xl:text-5xl font-bold leading-[1.08] tracking-tight text-white text-balance">
              Curated activities &amp; floral styling for joyful celebrations.
            </h1>
          </div>
        </section>

        {/* Right sign-in / guest flow */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-5 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="lg:hidden mb-8">
              <span className="font-display text-2xl font-bold tracking-tight text-zinc-900">
                Rainbow Events
              </span>
            </div>

            <div className="mb-8">
              <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-900">
                {mode === 'login' ? 'Plan your next event' : 'Create your account'}
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                {mode === 'login'
                  ? 'Sign in to track your bookings, or continue right away as a guest.'
                  : 'Register once to save your event briefs and booking reference history.'}
              </p>
            </div>

            <div className="mb-6 flex items-center gap-1 rounded-lg bg-stone-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`flex-1 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-phone" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Phone Number <span className="text-zinc-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-password" className="block text-sm font-medium text-zinc-800 mb-1.5">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || guestLoading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-zinc-400">
              <div className="h-px flex-1 bg-stone-200" />
              <span>or</span>
              <div className="h-px flex-1 bg-stone-200" />
            </div>

            <button
              type="button"
              onClick={handleGuest}
              disabled={guestLoading || submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-stone-50 disabled:opacity-60 cursor-pointer"
            >
              {guestLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4 text-zinc-500" />
              )}
              <span>Continue as Guest</span>
            </button>

            <p className="mt-6 text-xs leading-relaxed text-zinc-500">
              Guests can explore the full catalog, calculate package ranges, and submit booking
              requests. Account holders can also view submitted booking references across visits.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
