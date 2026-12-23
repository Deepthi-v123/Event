export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'guest';
  createdAt: string;
}

export interface CatalogVariant {
  id: string;
  label: string;
  detail: string;
  priceMin: number;
  priceMax: number;
}

export type CatalogArtStyle =
  | 'bouncy'
  | 'caricature'
  | 'tattoo'
  | 'face-paint'
  | 'pottery'
  | 'pot-painting'
  | 'paper-crafts'
  | 'hair-braiding'
  | 'slime'
  | 'magnets'
  | 'nail-art'
  | 'balloon-organic'
  | 'balloon-neon'
  | 'balloon-ceiling'
  | 'flower-stage'
  | 'flower-marigold'
  | 'flower-tables';

export interface CatalogItem {
  id: string;
  category: 'activity' | 'decoration';
  tier: 'Tier A' | 'Tier B' | 'Balloon Decor' | 'Flower Decor';
  name: string;
  shortDescription: string;
  imageUrl?: string;
  artStyle: CatalogArtStyle;
  accentHex: string;
  surfaceTint: string;
  priceMin: number;
  priceMax: number;
  unitLabel: string;
  durationNote: string;
  setupNote: string;
  variants: CatalogVariant[];
}

export interface PolicyItem {
  id: string;
  title: string;
  summary: string;
  details: string[];
}

export interface CartSelection {
  itemId: string;
  variantId: string;
  quantity: number;
}

export interface BookingLineItem {
  itemId: string;
  name: string;
  category: 'activity' | 'decoration';
  tier: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitMin: number;
  unitMax: number;
  lineMin: number;
  lineMax: number;
}

export interface BookingRecord {
  referenceId: string;
  userId: string;
  createdAt: string;
  status: 'pending_review';
  eventDate: string;
  eventTime: string;
  guestCount: number;
  venueAddress: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  specialRequirements: string;
  items: BookingLineItem[];
  totalMin: number;
  totalMax: number;
  advanceMin: number;
  advanceMax: number;
  teamSummaryText: string;
}

export interface SupportTicketRecord {
  ticketId: string;
  userId: string | null;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  createdAt: string;
  status: 'open';
}

export type DashboardTab = 'activities' | 'decorations' | 'booking' | 'policies' | 'support';

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
