import { Loader2, LogOut, MessageCircle, ShoppingBag } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { AssistantDrawer } from './components/AssistantDrawer';
import { AuthScreen } from './components/AuthScreen';
import { BookingBuilder } from './components/BookingBuilder';
import { CatalogCard } from './components/CatalogCard';
import { PoliciesView } from './components/PoliciesView';
import { SupportView } from './components/SupportView';
import {
  type BookingRecord,
  type CartSelection,
  type CatalogItem,
  type DashboardTab,
  type PolicyItem,
  type User,
  formatInr,
} from './types';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>('activities');
  const [activityFilter, setActivityFilter] = useState<'all' | 'Tier A' | 'Tier B'>('all');
  const [decorFilter, setDecorFilter] = useState<'all' | 'Balloon Decor' | 'Flower Decor'>('all');
  const [selections, setSelections] = useState<CartSelection[]>([]);
  const [pastBookings, setPastBookings] = useState<BookingRecord[]>([]);
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingCatalog(true);
      setCatalogError(null);
      try {
        const res = await api.fetchCatalog();
        if (!active) return;
        setCatalog(res.items);
        setPolicies(res.policies);
      } catch (err) {
        if (!active) return;
        setCatalogError(err instanceof Error ? err.message : 'Unable to load catalog right now.');
      } finally {
        if (active) setLoadingCatalog(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      setPastBookings([]);
      return;
    }
    let active = true;
    api
      .fetchBookings(token)
      .then((res) => {
        if (active) setPastBookings(res.bookings);
      })
      .catch(() => {
        // Silent initial booking history check
      });
    return () => {
      active = false;
    };
  }, [token]);

  const activities = useMemo(() => {
    const base = catalog.filter((c) => c.category === 'activity');
    if (activityFilter === 'all') return base;
    return base.filter((c) => c.tier === activityFilter);
  }, [catalog, activityFilter]);

  const decorations = useMemo(() => {
    const base = catalog.filter((c) => c.category === 'decoration');
    if (decorFilter === 'all') return base;
    return base.filter((c) => c.tier === decorFilter);
  }, [catalog, decorFilter]);

  const totals = useMemo(() => {
    let min = 0;
    let max = 0;
    let count = 0;
    for (const sel of selections) {
      const item = catalog.find((c) => c.id === sel.itemId);
      if (!item) continue;
      const variant = item.variants.find((v) => v.id === sel.variantId) ?? item.variants[0];
      min += variant.priceMin * sel.quantity;
      max += variant.priceMax * sel.quantity;
      count += sel.quantity;
    }
    return { min, max, count };
  }, [selections, catalog]);

  function handleToggleItem(item: CatalogItem) {
    setSelections((prev) => {
      const exists = prev.some((s) => s.itemId === item.id);
      if (exists) return prev.filter((s) => s.itemId !== item.id);
      return [...prev, { itemId: item.id, variantId: item.variants[0].id, quantity: 1 }];
    });
  }

  function handleVariantChange(item: CatalogItem, variantId: string) {
    setSelections((prev) => {
      const exists = prev.some((s) => s.itemId === item.id);
      if (!exists) {
        return [...prev, { itemId: item.id, variantId, quantity: 1 }];
      }
      return prev.map((s) => (s.itemId === item.id ? { ...s, variantId } : s));
    });
  }

  function handleQuantityChange(itemId: string, quantity: number) {
    setSelections((prev) => prev.map((s) => (s.itemId === itemId ? { ...s, quantity } : s)));
  }

  function handleRemoveItem(itemId: string) {
    setSelections((prev) => prev.filter((s) => s.itemId !== itemId));
  }

  function handleSignOut() {
    setToken(null);
    setUser(null);
    setActiveTab('activities');
  }

  if (!token || !user) {
    return (
      <AuthScreen
        onAuthenticated={(newToken, newUser) => {
          setToken(newToken);
          setUser(newUser);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFCFA]">
      <div className="rainbow-hairline h-1 w-full shrink-0" aria-hidden="true" />

      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('activities')}
            className="font-display text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Rainbow Events
          </button>

          {/* Zone 2: Primary navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
            {(
              [
                ['activities', 'Activities'],
                ['decorations', 'Decorations'],
                ['policies', 'Policies'],
                ['support', 'Support'],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition cursor-pointer ${
                  activeTab === tab
                    ? 'text-zinc-900 font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-rose-600'
                    : 'hover:text-zinc-900'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('booking')}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 cursor-pointer shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">Booking ({totals.count})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile tab strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden flex items-center gap-1 overflow-x-auto border-b border-stone-200 bg-white px-4 py-2"
      >
        {(
          [
            ['activities', 'Activities'],
            ['decorations', 'Decorations'],
            ['booking', `Booking (${totals.count})`],
            ['policies', 'Policies'],
            ['support', 'Support'],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              activeTab === tab
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-stone-100'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Main content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {loadingCatalog ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-zinc-500">
            <Loader2 className="h-6 w-6 animate-spin text-rose-600" />
            <p className="text-sm">Loading Rainbow Events catalog…</p>
          </div>
        ) : catalogError ? (
          <div className="mx-auto max-w-md rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
            <h2 className="font-display text-lg font-semibold text-rose-900">
              Could not load catalog
            </h2>
            <p className="mt-1 text-sm text-rose-800">{catalogError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'activities' && (
              <div className="space-y-8">
                <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-stone-200 pb-6">
                  <div>
                    <p className="text-xs font-medium text-zinc-500">
                      Signed in as {user.name} · {user.role === 'guest' ? 'Guest session' : 'Member'}
                    </p>
                    <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900">
                      Activities Catalog
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-zinc-600">
                      Select one or more supervised stations across Tier A (₹6,000 – ₹8,000) and
                      Tier B (₹3,000 – ₹6,000). Every package includes artists, supplies, and
                      setup support.
                    </p>
                  </div>

                  <div className="flex items-center gap-1 self-start md:self-auto rounded-lg bg-stone-100 p-1">
                    {(['all', 'Tier A', 'Tier B'] as const).map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setActivityFilter(filter)}
                        className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                          activityFilter === filter
                            ? 'bg-white text-zinc-900 shadow-sm'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        {filter === 'all' ? 'All Tiers' : filter}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {activities.map((item) => (
                    <CatalogCard
                      key={item.id}
                      item={item}
                      selection={selections.find((s) => s.itemId === item.id)}
                      onToggle={handleToggleItem}
                      onVariantChange={handleVariantChange}
                      onQuantityChange={handleQuantityChange}
                    />
                  ))}
                </section>
              </div>
            )}

            {activeTab === 'decorations' && (
              <div className="space-y-8">
                <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-stone-200 pb-6">
                  <div>
                    <p className="text-xs font-medium text-zinc-500">
                      Complete Styling · ₹8,000 – ₹25,000
                    </p>
                    <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900">
                      Decorations Gallery
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-zinc-600">
                      Choose organic balloon installations or fresh seasonal flower backdrops.
                      All decor packages include delivery, rigging, and post-event teardown.
                    </p>
                  </div>

                  <div className="flex items-center gap-1 self-start md:self-auto rounded-lg bg-stone-100 p-1">
                    {(['all', 'Balloon Decor', 'Flower Decor'] as const).map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setDecorFilter(filter)}
                        className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                          decorFilter === filter
                            ? 'bg-white text-zinc-900 shadow-sm'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        {filter === 'all' ? 'All Decor' : filter}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {decorations.map((item) => (
                    <CatalogCard
                      key={item.id}
                      item={item}
                      selection={selections.find((s) => s.itemId === item.id)}
                      onToggle={handleToggleItem}
                      onVariantChange={handleVariantChange}
                      onQuantityChange={handleQuantityChange}
                    />
                  ))}
                </section>
              </div>
            )}

            {activeTab === 'booking' && (
              <BookingBuilder
                token={token}
                user={user}
                catalog={catalog}
                selections={selections}
                pastBookings={pastBookings}
                onQuantityChange={handleQuantityChange}
                onRemoveItem={handleRemoveItem}
                onBrowseCatalog={(tab) => setActiveTab(tab)}
                onBookingCreated={(booking) => {
                  setPastBookings((prev) => [booking, ...prev]);
                  setSelections([]);
                }}
              />
            )}

            {activeTab === 'policies' && <PoliciesView policies={policies} />}

            {activeTab === 'support' && <SupportView token={token} user={user} />}
          </>
        )}
      </main>

      {/* Live estimate bar when items selected on catalog tabs */}
      {totals.count > 0 && activeTab !== 'booking' && (
        <div className="sticky bottom-0 z-20 border-t border-stone-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="min-w-0">
              <div className="text-xs text-zinc-500">
                {totals.count} selected item{totals.count === 1 ? '' : 's'}
              </div>
              <div className="font-mono text-sm sm:text-base font-bold text-zinc-900 tabular-nums truncate">
                Est. {formatInr(totals.min)} – {formatInr(totals.max)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('booking')}
              className="whitespace-nowrap rounded-lg bg-zinc-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-zinc-800 cursor-pointer shrink-0"
            >
              Review Booking
            </button>
          </div>
        </div>
      )}

      {/* Quiet footer with secondary account & assistant actions */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-zinc-500 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-display font-semibold text-zinc-800">Rainbow Events</span>
            <span>Bengaluru · Events &amp; Celebrations</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-rose-600 transition cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Ask Assistant</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-zinc-900 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Floating assistant button positioned cleanly away from sticky checkout bar */}
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label="Open Rainbow Events text and voice assistant"
        className={`fixed right-5 z-30 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-zinc-800 cursor-pointer ${
          totals.count > 0 && activeTab !== 'booking' ? 'bottom-20' : 'bottom-5'
        }`}
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Assistant</span>
      </button>

      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        catalog={catalog}
        policies={policies}
      />
    </div>
  );
}
