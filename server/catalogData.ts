export interface CatalogVariant {
  id: string;
  label: string;
  detail: string;
  priceMin: number;
  priceMax: number;
}

export interface CatalogItem {
  id: string;
  category: 'activity' | 'decoration';
  tier: 'Tier A' | 'Tier B' | 'Balloon Decor' | 'Flower Decor';
  name: string;
  shortDescription: string;
  imageUrl?: string;
  artStyle:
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

export const CATALOG_ITEMS: CatalogItem[] = [
  // ─── Activities: Tier A (₹6,000 – ₹8,000) ─────────────────────────────
  {
    id: 'act-bouncy-castle',
    category: 'activity',
    tier: 'Tier A',
    name: 'Bouncy Castles',
    shortDescription:
      'Sanitised commercial-grade inflatables with blower, padded entry mat, and one dedicated safety attendant.',
    imageUrl: '/src/assets/images/activity_bouncy_castle_1798026748981.jpg',
    artStyle: 'bouncy',
    accentHex: '#E11D48',
    surfaceTint: '#FFF1F2',
    priceMin: 6000,
    priceMax: 8000,
    unitLabel: 'per castle / 3 hrs',
    durationNote: '3 hours active play',
    setupNote: 'Requires flat 14x14 ft surface & 15A power point',
    variants: [
      { id: 'mini-pastel', label: 'Mini Pastel Hopper (8×8 ft)', detail: 'Ideal for toddlers ages 2–5', priceMin: 6000, priceMax: 6500 },
      { id: 'classic-rainbow', label: 'Classic Rainbow Castle (12×12 ft)', detail: 'Best seller for ages 4–10', priceMin: 6800, priceMax: 7400 },
      { id: 'jumbo-slide', label: 'Jumbo Castle + Slide (15×12 ft)', detail: 'High capacity with mesh safety sides', priceMin: 7500, priceMax: 8000 },
    ],
  },
  {
    id: 'act-caricature',
    category: 'activity',
    tier: 'Tier A',
    name: 'Caricature Artist',
    shortDescription:
      'Live hand-drawn portrait caricatures on heavyweight A4 art sheets with protective sleeves for every guest.',
    imageUrl: '/src/assets/images/activity_face_art_1798026750011.jpg',
    artStyle: 'caricature',
    accentHex: '#D97706',
    surfaceTint: '#FFFBEB',
    priceMin: 6000,
    priceMax: 8000,
    unitLabel: 'per artist / 3 hrs',
    durationNote: '18–25 portraits per session',
    setupNote: 'Two chairs & well-lit shaded corner',
    variants: [
      { id: 'mono-ink', label: 'Black & White Ink Sketches', detail: 'Fast 5-min playful line portraits', priceMin: 6000, priceMax: 6500 },
      { id: 'colour-wash', label: 'Watercolour Wash Portraits', detail: 'Vibrant shaded keepsake prints', priceMin: 7000, priceMax: 7600 },
      { id: 'digital-ipad', label: 'Digital Tablet Live Prints', detail: 'Instant WhatsApp copy + printed card', priceMin: 7500, priceMax: 8000 },
    ],
  },
  {
    id: 'act-tattoo',
    category: 'activity',
    tier: 'Tier A',
    name: 'Temporary Tattoo Bar',
    shortDescription:
      'Skin-safe waterproof glitter, airbrush, and metallic stencil tattoos applied cleanly in under two minutes.',
    imageUrl: '/src/assets/images/activity_tattoo_bar_1798027948915.jpg',
    artStyle: 'tattoo',
    accentHex: '#7C3AED',
    surfaceTint: '#F5F3FF',
    priceMin: 6000,
    priceMax: 8000,
    unitLabel: 'per station / 3 hrs',
    durationNote: 'Up to 60–80 applications',
    setupNote: 'One 4 ft table & two chairs',
    variants: [
      { id: 'glitter-bar', label: 'Shimmer Glitter Stencils', detail: '120+ playful icons, lasts 3–5 days', priceMin: 6000, priceMax: 6600 },
      { id: 'metallic-sheet', label: 'Gold & Rose-Gold Metallic Foil', detail: 'Popular for teen & adult events', priceMin: 6800, priceMax: 7400 },
      { id: 'airbrush-custom', label: 'Custom Airbrush Ink Studio', detail: 'Bold matte finishes & event logo stencil', priceMin: 7400, priceMax: 8000 },
    ],
  },
  {
    id: 'act-face-painting',
    category: 'activity',
    tier: 'Tier A',
    name: 'Face Painting',
    shortDescription:
      'Dermatologist-tested, hypoallergenic cosmetic paints with butterflies, florals, superhero masks, and gentle sparkle.',
    imageUrl: '/src/assets/images/activity_face_art_1798026750011.jpg',
    artStyle: 'face-paint',
    accentHex: '#0284C7',
    surfaceTint: '#F0F9FF',
    priceMin: 6000,
    priceMax: 8000,
    unitLabel: 'per artist / 3 hrs',
    durationNote: '25–35 full/cheek designs',
    setupNote: 'Clean table near water access preferred',
    variants: [
      { id: 'classic-cheek', label: 'Cheek & Mini motifs', detail: 'High-speed line friendly for big parties', priceMin: 6000, priceMax: 6500 },
      { id: 'full-face', label: 'Full-Face Thematic Art', detail: 'Detailed masks, crowns & flora', priceMin: 6800, priceMax: 7500 },
      { id: 'neon-uv', label: 'Glow / UV Party Edition', detail: 'Lights up under evening blacklights', priceMin: 7500, priceMax: 8000 },
    ],
  },
  {
    id: 'act-pottery',
    category: 'activity',
    tier: 'Tier A',
    name: 'Live Pottery Wheel',
    shortDescription:
      'Guided electric wheel throwing where every guest shapes their own miniature clay bowl or vase to take home.',
    imageUrl: '/src/assets/images/activity_pottery_crafts_1798026748176.jpg',
    artStyle: 'pottery',
    accentHex: '#B45309',
    surfaceTint: '#FEF3C7',
    priceMin: 6000,
    priceMax: 8000,
    unitLabel: 'per wheel / 3 hrs',
    durationNote: '20–30 handmade pieces',
    setupNote: 'Requires 1 power socket & splash mat area',
    variants: [
      { id: 'single-wheel', label: 'Single Studio Wheel (20 pieces)', detail: 'Includes clay, aprons & takeaway boxes', priceMin: 6000, priceMax: 6800 },
      { id: 'wheel-plus-hand', label: 'Wheel + Hand-Building Table (35 pieces)', detail: 'Zero waiting with coil & pinch clay bar', priceMin: 7000, priceMax: 8000 },
    ],
  },
  {
    id: 'act-pot-painting',
    category: 'activity',
    tier: 'Tier A',
    name: 'Terracotta Pot Painting',
    shortDescription:
      'Curated DIY painting bar with smooth terracotta planters, quick-dry acrylics, stencils, and kraft takeaway bags.',
    imageUrl: '/src/assets/images/activity_pottery_crafts_1798026748176.jpg',
    artStyle: 'pot-painting',
    accentHex: '#059669',
    surfaceTint: '#ECFDF5',
    priceMin: 6000,
    priceMax: 8000,
    unitLabel: 'per batch / 3 hrs',
    durationNote: 'Up to 40 painted planters',
    setupNote: 'Covered table seating 8–10 guests at a time',
    variants: [
      { id: 'mini-20', label: '20 Mini Planters + Paint Kit', detail: 'Includes brushes, aprons & matte sealer', priceMin: 6000, priceMax: 6600 },
      { id: 'standard-30', label: '30 Pots + Succulent Seed Packets', detail: 'Eco-friendly party return gift', priceMin: 6900, priceMax: 7500 },
      { id: 'deluxe-40', label: '40 Designer Pots + Gift Boxes', detail: 'Includes metallic pens & ribbon tags', priceMin: 7600, priceMax: 8000 },
    ],
  },
  {
    id: 'act-paper-crafts',
    category: 'activity',
    tier: 'Tier A',
    name: 'Artisan Paper Crafts',
    shortDescription:
      'Hands-on origami, quilling bookmarks, paper crowns, and festive garlands guided by two patient craft mentors.',
    imageUrl: '/src/assets/images/activity_paper_crafts_1798027947884.jpg',
    artStyle: 'paper-crafts',
    accentHex: '#DC2626',
    surfaceTint: '#FEF2F2',
    priceMin: 6000,
    priceMax: 8000,
    unitLabel: 'per station / 3 hrs',
    durationNote: 'Up to 35 participants',
    setupNote: 'Indoor or wind-sheltered table setup',
    variants: [
      { id: 'origami-studio', label: 'Origami Animals & Boxes (30 kits)', detail: 'Printed patterned Japanese papers', priceMin: 6000, priceMax: 6700 },
      { id: 'crowns-masks', label: 'Themed Crowns & Party Masks (35 kits)', detail: 'Pre-cut glitter cardstock & stickers', priceMin: 6800, priceMax: 7400 },
      { id: 'quilling-frames', label: 'Quilling Greeting Cards & Frames', detail: 'Premium keepsake craft for older kids', priceMin: 7400, priceMax: 8000 },
    ],
  },

  // ─── Activities: Tier B (₹3,000 – ₹6,000) ─────────────────────────────
  {
    id: 'act-hair-braiding',
    category: 'activity',
    tier: 'Tier B',
    name: 'Hair Braiding & Beads',
    shortDescription:
      'Colourful thread wraps, pastel extension braids, wooden beads, and tiny floral clips styled with zero heat.',
    imageUrl: '/src/assets/images/activity_hair_braiding_1798027950172.jpg',
    artStyle: 'hair-braiding',
    accentHex: '#DB2777',
    surfaceTint: '#FDF2F8',
    priceMin: 3000,
    priceMax: 6000,
    unitLabel: 'per stylist / 3 hrs',
    durationNote: '20–30 hair styles per session',
    setupNote: 'High stool, mirror & good lighting',
    variants: [
      { id: 'thread-wraps', label: 'Pastel Thread & Bead Accents', detail: 'Quick 5-min colourful braids', priceMin: 3000, priceMax: 4200 },
      { id: 'extension-braids', label: 'Box & Fishtail Extensions', detail: 'Clip-in rainbow strands & hair charms', priceMin: 4500, priceMax: 6000 },
    ],
  },
  {
    id: 'act-slime-making',
    category: 'activity',
    tier: 'Tier B',
    name: 'Sensory Slime Lab',
    shortDescription:
      'Borax-free washable slime station where kids mix colours, foam beads, charms, and scents inside lidded jars.',
    imageUrl: '/src/assets/images/activity_slime_lab_1798027950744.jpg',
    artStyle: 'slime',
    accentHex: '#0D9488',
    surfaceTint: '#F0FDFA',
    priceMin: 3000,
    priceMax: 6000,
    unitLabel: 'per batch / 3 hrs',
    durationNote: '20–35 takeaway slime jars',
    setupNote: 'Wipe-clean table away from carpets',
    variants: [
      { id: 'classic-20', label: 'Clear & Pastel Slime (20 jars)', detail: 'Includes glitter & safe activator', priceMin: 3000, priceMax: 4200 },
      { id: 'deluxe-35', label: 'Cloud & Charm Slime Bar (35 jars)', detail: 'Custom labels, charms & foam pearls', priceMin: 4600, priceMax: 6000 },
    ],
  },
  {
    id: 'act-magnet-making',
    category: 'activity',
    tier: 'Tier B',
    name: 'Refrigerator Magnet Making',
    shortDescription:
      'Decorate laser-cut wooden or polymer clay shapes, seal with strong magnetic backs, and pack as party souvenirs.',
    imageUrl: '/src/assets/images/activity_magnet_making_1798028355105.jpg',
    artStyle: 'magnets',
    accentHex: '#2563EB',
    surfaceTint: '#EFF6FF',
    priceMin: 3000,
    priceMax: 6000,
    unitLabel: 'per batch / 3 hrs',
    durationNote: '25–45 finished magnets',
    setupNote: 'Standard 4–6 ft table with seating',
    variants: [
      { id: 'wood-25', label: 'Hand-Painted Wood Shapes (25 pcs)', detail: 'Animals, florals, clouds & initials', priceMin: 3000, priceMax: 4300 },
      { id: 'clay-45', label: 'Moulded Clay & Resin Look (45 pcs)', detail: 'Includes paint markers & backing cards', priceMin: 4500, priceMax: 6000 },
    ],
  },
  {
    id: 'act-nail-art',
    category: 'activity',
    tier: 'Tier B',
    name: 'Express Nail Art Studio',
    shortDescription:
      'Peel-off non-toxic kid-friendly polishes, botanical decals, micro-pearls, and rainbow French tips.',
    imageUrl: '/src/assets/images/activity_nail_art_1798028352169.jpg',
    artStyle: 'nail-art',
    accentHex: '#9333EA',
    surfaceTint: '#FAF5FF',
    priceMin: 3000,
    priceMax: 6000,
    unitLabel: 'per artist / 3 hrs',
    durationNote: '25–35 mini manicures',
    setupNote: 'Small manicure table & two cushioned chairs',
    variants: [
      { id: 'kids-peeloff', label: 'Kids Peel-Off Polish & Stickers', detail: 'Water-based gentle formulas', priceMin: 3000, priceMax: 4200 },
      { id: 'studio-gel-look', label: 'Adults & Teens Nail Art Bar', detail: 'Ombré tips, gems & glossy top coat', priceMin: 4500, priceMax: 6000 },
    ],
  },

  // ─── Decorations: Balloon & Flower (₹8,000 – ₹25,000) ─────────────────
  {
    id: 'decor-balloon-organic',
    category: 'decoration',
    tier: 'Balloon Decor',
    name: 'Organic Balloon Arch & Backdrop',
    shortDescription:
      'Sculptural double-stuffed matte balloon garland framed around a custom arch panel with plinths for cake display.',
    imageUrl: '/src/assets/images/decor_balloon_arch_1798026750325.jpg',
    artStyle: 'balloon-organic',
    accentHex: '#E11D48',
    surfaceTint: '#FFF1F2',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: '3 hr install before event start',
    setupNote: 'Includes stand rental, pickup & eco-disposal',
    variants: [
      { id: 'pastel-ring', label: 'Essential Arch Garland (8 ft)', detail: 'Single matte palette + circular ring stand', priceMin: 8000, priceMax: 11500 },
      { id: 'layered-backdrop', label: 'Double-Panel Backdrop + Cake Plinths', detail: 'Custom colour palette, neon/foil sign slot', priceMin: 13000, priceMax: 18500 },
      { id: 'grand-pavilion', label: 'Grand Pavilion Suite (18 ft+)', detail: 'Full stage arch, floor clusters & entrance pillars', priceMin: 19500, priceMax: 25000 },
    ],
  },
  {
    id: 'decor-balloon-ceiling',
    category: 'decoration',
    tier: 'Balloon Decor',
    name: 'Canopy & Room Balloon Styling',
    shortDescription:
      'Air-suspended ceiling clusters, ribbon drops, entryway columns, and matching table balloon bouquets.',
    imageUrl: '/src/assets/images/decor_balloon_ceiling_1798027949694.jpg',
    artStyle: 'balloon-ceiling',
    accentHex: '#F59E0B',
    surfaceTint: '#FFFBEB',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: '2–3 hr on-site styling',
    setupNote: 'Non-damaging venue-safe rigging hooks',
    variants: [
      { id: 'home-lounge', label: 'Living Room / Terrace Refresh', detail: '80 ceiling balloons + 2 standing columns', priceMin: 8000, priceMax: 11000 },
      { id: 'banquet-canopy', label: 'Banquet Hall Cluster Canopy', detail: '220 matte & chrome balloons + table tufts', priceMin: 13500, priceMax: 18000 },
      { id: 'full-venue-balloon', label: 'Full-Venue Rainbow Immersion', detail: 'Entrance tunnel, ceiling clouds & photo corner', priceMin: 19000, priceMax: 25000 },
    ],
  },
  {
    id: 'decor-flower-stage',
    category: 'decoration',
    tier: 'Flower Decor',
    name: 'Fresh Floral Stage & Backdrop',
    shortDescription:
      'Seasonal garden roses, hydrangeas, lisianthus, and airy eucalyptus arranged in sculptural ceramic and brass vessels.',
    imageUrl: '/src/assets/images/decor_floral_stage_1798026750913.jpg',
    artStyle: 'flower-stage',
    accentHex: '#059669',
    surfaceTint: '#ECFDF5',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: 'Fresh stems delivered morning of event',
    setupNote: 'Custom pleated drapery & brass urn rentals',
    variants: [
      { id: 'intimate-frame', label: 'Intimate Floral Frame (8 ft)', detail: 'Asymmetric meadow sprays on ivory frame', priceMin: 8000, priceMax: 12000 },
      { id: 'lush-backdrop', label: 'Half-Wall Garden Rose Backdrop', detail: 'Mixed seasonal florals + pleated cake table', priceMin: 14000, priceMax: 19000 },
      { id: 'editorial-wall', label: 'Full Fresh Flower Wall (10×8 ft)', detail: 'Dense luxury blooms + 5 brass urn arrangements', priceMin: 20000, priceMax: 25000 },
    ],
  },
  {
    id: 'decor-flower-tables',
    category: 'decoration',
    tier: 'Flower Decor',
    name: 'Festive Marigold & Table Florals',
    shortDescription:
      'Vibrant marigold cascades, jasmine strings, fairy-lit foliage runners, and handcrafted ceramic dining centerpieces.',
    imageUrl: '/src/assets/images/decor_flower_tables_1798027949447.jpg',
    artStyle: 'flower-tables',
    accentHex: '#EA580C',
    surfaceTint: '#FFF7ED',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: 'Ideal for housewarmings, haldi & birthdays',
    setupNote: 'Includes linen runners, votives & floral clearing',
    variants: [
      { id: 'table-runners', label: 'Dining Table Runners (Up to 4 tables)', detail: 'Fresh foliage, roses & brass tea-lights', priceMin: 8000, priceMax: 11500 },
      { id: 'marigold-drapes', label: 'Festive Marigold Entrance & Strings', detail: 'Layered yellow/orange garlands + jasmine bells', priceMin: 13000, priceMax: 18500 },
      { id: 'garden-soiree', label: 'Complete Garden Soirée Floral Suite', detail: 'Entry arch, 8 centerpieces & lounge accents', priceMin: 19500, priceMax: 25000 },
    ],
  },
  {
    id: 'decor-balloon-photowall',
    category: 'decoration',
    tier: 'Balloon Decor',
    name: 'Fairy-Lit Balloon Photo Booth Wall',
    shortDescription:
      'Evening-ready curved arch backdrop layered with warm fairy curtains, shimmer chrome balloons, and fluted cake plinths.',
    imageUrl: '/src/assets/images/decor_balloon_photowall_1798028355310.jpg',
    artStyle: 'balloon-neon',
    accentHex: '#C026D3',
    surfaceTint: '#FDF4FF',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: '3 hr install with lighting test',
    setupNote: 'Includes fairy-light dimmer & 2 white cake plinths',
    variants: [
      { id: 'petite-glow', label: 'Petite Arch + Fairy Curtain (7 ft)', detail: 'Ideal for home cake-cutting corners', priceMin: 8000, priceMax: 12000 },
      { id: 'shimmer-suite', label: 'Shimmer Arch + Double Plinths', detail: 'Warm neon sign slot & chrome accents', priceMin: 14000, priceMax: 19000 },
      { id: 'luxe-photowall', label: 'Grand Evening Photo Lounge (16 ft)', detail: 'Full backdrop wall, rug, florals & lighting', priceMin: 20000, priceMax: 25000 },
    ],
  },
  {
    id: 'decor-balloon-tunnel',
    category: 'decoration',
    tier: 'Balloon Decor',
    name: 'Entrance Balloon Arch & Pillars',
    shortDescription:
      'Sculptural outdoor walkway arch and twin standing balloon pillars blended with fresh eucalyptus and pampas sprigs.',
    imageUrl: '/src/assets/images/decor_balloon_tunnel_1798028355137.jpg',
    artStyle: 'balloon-organic',
    accentHex: '#0284C7',
    surfaceTint: '#F0F9FF',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: 'Weather-ready outdoor anchoring',
    setupNote: 'Includes weighted wooden bases & clean teardown',
    variants: [
      { id: 'twin-pillars', label: 'Twin Sculptural Entry Pillars (7 ft)', detail: 'Perfect for porch or banquet doorway', priceMin: 8000, priceMax: 11000 },
      { id: 'pathway-arch', label: 'Full Walkway Rainbow Arch (10 ft)', detail: 'Freestanding arch with dried botanicals', priceMin: 13000, priceMax: 18500 },
      { id: 'grand-tunnel', label: 'Extended Entry Tunnel + Signage', detail: 'Twin arches welcoming guests to garden hall', priceMin: 19500, priceMax: 25000 },
    ],
  },
  {
    id: 'decor-flower-canopy',
    category: 'decoration',
    tier: 'Flower Decor',
    name: 'Hanging Orchid & Rose Canopy',
    shortDescription:
      'Suspended overhead floral installation combining garden roses, white orchids, trailing jasmine, and warm fairy strands.',
    imageUrl: '/src/assets/images/decor_flower_canopy_1798028355995.jpg',
    artStyle: 'flower-stage',
    accentHex: '#BE185D',
    surfaceTint: '#FDF2F8',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: 'Same-day cold-chain floral rigging',
    setupNote: 'Requires ceiling rigging points or canopy frame',
    variants: [
      { id: 'mini-cloud', label: 'Sweetheart Table Floral Cloud (6 ft)', detail: 'Floating rose & eucalyptus centerpiece', priceMin: 8000, priceMax: 12500 },
      { id: 'dining-canopy', label: 'Long Dining Table Canopy (12 ft)', detail: 'Layered orchids, fairy drops & brass votives', priceMin: 14500, priceMax: 19500 },
      { id: 'grand-chandelier', label: 'Full Banquet Overhead Canopy', detail: 'Statement floral ceiling with table styling', priceMin: 20500, priceMax: 25000 },
    ],
  },
  {
    id: 'decor-flower-lounge',
    category: 'decoration',
    tier: 'Flower Decor',
    name: 'White & Greenery Lounge Florals',
    shortDescription:
      'Minimalist matte ceramic floor urns overflowing with white hydrangeas, cream roses, ranunculus, and olive branches.',
    imageUrl: '/src/assets/images/decor_flower_lounge_1798028355256.jpg',
    artStyle: 'flower-marigold',
    accentHex: '#4D7C0F',
    surfaceTint: '#F7FEE7',
    priceMin: 8000,
    priceMax: 25000,
    unitLabel: 'complete setup',
    durationNote: 'Clean architectural styling',
    setupNote: 'Includes ceramic floor vase rentals & votives',
    variants: [
      { id: 'duo-urns', label: 'Signature Ceramic Vase Duo', detail: 'Two floor urns framing sofa or doorway', priceMin: 8000, priceMax: 11500 },
      { id: 'lounge-corner', label: 'Styled Lounge Trio + Coffee Table Florals', detail: 'Three urns, centerpiece & brass candle set', priceMin: 13000, priceMax: 18500 },
      { id: 'full-ivory-suite', label: 'Complete Ivory Garden Lounge Suite', detail: 'Six vessels, aisle accents & linen throws', priceMin: 19500, priceMax: 25000 },
    ],
  },
];

export const POLICIES: PolicyItem[] = [
  {
    id: 'pol-booking',
    title: 'Booking & Confirmation',
    summary: 'Dates are held upon booking request review and 30% advance payment.',
    details: [
      'Submitting a booking request locks a tentative 24-hour slot review with our event coordinator.',
      'Final confirmation email and coordinator assignment are sent within 4 business hours of receiving the advance.',
      'Package estimates shown in the builder are indicative ranges; exact quotes depend on chosen variants, venue distance, and customisation.',
    ],
  },
  {
    id: 'pol-advance',
    title: 'Advance Payment & Billing',
    summary: '30% advance to reserve, 70% balance payable prior to setup or on event day.',
    details: [
      '30% advance is required to lock activity artists, inflatables, and wholesale fresh flower orders.',
      'Remaining 70% balance is due at least 24 hours before event start (or via UPI/bank transfer upon venue arrival check-in).',
      'GST-compliant invoices are generated for all confirmed corporate and private bookings.',
    ],
  },
  {
    id: 'pol-reschedule',
    title: 'Rescheduling Policy',
    summary: 'One complimentary date shift permitted up to 7 days before your event.',
    details: [
      'Requests made 7 or more days in advance can be rescheduled once at no extra charge, subject to date availability within 90 days.',
      'Reschedules between 3 and 6 days prior incur a 15% fresh-prep / artist holding fee for floral and custom craft kits.',
      'Outdoor weather delays can be shifted to an indoor backup zone at the same venue at no extra fee.',
    ],
  },
  {
    id: 'pol-cancellation',
    title: 'Cancellation & Refunds',
    summary: 'Tiered refunds protect custom floral procurement and reserved artist hours.',
    details: [
      '10+ days before event: Full advance refund minus ₹1,000 administrative processing fee.',
      '4 to 9 days before event: 50% of the advance payment is refunded or credited toward a future event within 6 months.',
      'Under 72 hours before event: Advance payment is non-refundable as artists and perishable florals are already dispatched.',
    ],
  },
  {
    id: 'pol-safety',
    title: 'Safety, Hygiene & Setup Requirements',
    summary: 'Non-toxic supplies, dedicated attendants, and clear space/power specs.',
    details: [
      'All face paints, nail polishes, tattoo glitters, and slime activators are skin-safe, washable, and borax-free.',
      'Bouncy castles require a flat, debris-free surface, 15A grounded power outlet within 30 ft, and adult supervision alongside our attendant.',
      'Our team arrives 90–180 minutes early depending on decor complexity; please ensure venue lift/parking access is cleared in advance.',
    ],
  },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
