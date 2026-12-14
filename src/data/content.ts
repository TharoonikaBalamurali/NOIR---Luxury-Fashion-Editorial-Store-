import type { Photo } from "./images";

/* ---------- Hero campaign ---------- */
export const HERO_SLIDES: { photo: Photo; season: string; title: string; accent: string; line: string; alt: string; to: string }[] = [
  { photo: "w-ivory-blouse", season: "Signature Edit", title: "Ivory", accent: "Silk", line: "A washed silk blouse over pleated wool.", alt: "Woman in an ivory silk blouse and pleated taupe trousers in sunlight", to: "/collections/signature" },
  { photo: 71, season: "The Trench Edit", title: "Cut to", accent: "Last", line: "Cotton gabardine, belted and double-breasted, made in a single season to wear for twenty.", alt: "Model walking in a belted camel trench coat", to: "/shop/women/outerwear" },
  { photo: "m-navy-peacoat", season: "Menswear", title: "Weight &", accent: "Warmth", line: "Double-breasted melton over cable knit, built for travel and evenings out.", alt: "Man in a navy double-breasted peacoat over a cable knit", to: "/shop/men/outerwear" },
];

/* ---------- Lookbook ---------- */
export interface Look {
  photo: Photo;
  title: string;
  story: string;
  alt: string;
  hotspots: { x: number; y: number; slug: string }[];
}
export const LOOKS: Look[] = [
  { photo: 60, title: "Look 01 — Gallery Opening", story: "A long black coat over a roll neck. The hat stays on.", alt: "Model in black coat and hat", hotspots: [{ x: 50, y: 55, slug: "long-wool-coat-women" }] },
  { photo: 66, title: "Look 02 — The Late Meeting", story: "Navy tailoring, a crisp poplin and a tie in deep stripe.", alt: "Man in a navy suit and striped tie", hotspots: [{ x: 35, y: 45, slug: "single-breasted-blazer-men" }, { x: 55, y: 30, slug: "poplin-dress-shirt-men" }] },
  { photo: 71, title: "Look 03 — Left Bank Morning", story: "The camel trench, belted tight, with black boots.", alt: "Woman walking in a camel trench coat", hotspots: [{ x: 45, y: 40, slug: "belted-camel-trench-women" }] },
  { photo: 49, title: "Look 04 — After Dark", story: "Lambskin rider jacket and a black jean, nothing else.", alt: "Man in a black leather jacket sitting on a ledge", hotspots: [{ x: 45, y: 40, slug: "leather-rider-jacket-men" }, { x: 55, y: 75, slug: "washed-black-jean-men" }] },
  { photo: 43, title: "Look 05 — Evening in Bordeaux", story: "An off-shoulder midi, a single gold earring.", alt: "Woman in an off-shoulder dress against a violet wall", hotspots: [{ x: 52, y: 55, slug: "off-shoulder-midi-dress-women" }] },
  { photo: 69, title: "Look 06 — Riviera Noon", story: "A ribbed knit dress, a straw hat and dark lenses.", alt: "Woman in a fitted grey dress and sun hat", hotspots: [{ x: 50, y: 55, slug: "fitted-knit-dress-women" }, { x: 55, y: 16, slug: "oversized-cat-eye-accessories" }] },
];

/* ---------- Sample reviews (demo data, clearly labelled in the UI) ---------- */
export interface Review {
  id: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  size?: string;
  fit?: "Runs small" | "True to size" | "Runs large";
  verified: boolean;
  demo: boolean;
  helpful: number;
}

const SAMPLE: Omit<Review, "id" | "date" | "helpful">[] = [
  { author: "Aarav M.", city: "Mumbai", rating: 5, title: "Better in person", body: "The fabric has real weight to it and the finishing inside is as clean as the outside. Kept its shape after several wears.", size: "M", fit: "True to size", verified: true, demo: true },
  { author: "Ishita R.", city: "Bengaluru", rating: 4, title: "Beautiful, slightly roomy", body: "Lovely drape and colour. I sized down for a closer fit and that worked well for me.", size: "S", fit: "Runs large", verified: true, demo: true },
  { author: "Kabir S.", city: "Delhi", rating: 5, title: "Worth waiting for", body: "Packaging was understated and the piece itself feels considered. I will be back for another colour.", size: "L", fit: "True to size", verified: false, demo: true },
  { author: "Meera T.", city: "Chennai", rating: 3, title: "Good, not perfect", body: "Quality is excellent, but the sleeve length was a little long for me. Exchange was easy.", size: "S", fit: "Runs large", verified: true, demo: true },
  { author: "Rohan D.", city: "Pune", rating: 5, title: "An everyday favourite", body: "I have reached for this more than anything else this season. Simple and very well made.", size: "M", fit: "True to size", verified: true, demo: true },
];

export function sampleReviewsFor(productId: string): Review[] {
  const n = parseInt(productId.slice(1), 10);
  const count = 3 + (n % 3);
  return Array.from({ length: count }, (_, k) => {
    const base = SAMPLE[(n + k) % SAMPLE.length];
    const d = new Date(Date.UTC(2026, 10, 28) - (k * 9 + (n % 7)) * 86400000);
    return { ...base, id: `${productId}-s${k}`, date: d.toISOString().slice(0, 10), helpful: (n * 3 + k * 5) % 17 };
  });
}

/* ---------- Size guide ---------- */
export const SIZE_CHART = {
  men: {
    XS: [86, 72, 88, 42, 62, 68], S: [92, 78, 94, 44, 63, 70], M: [98, 84, 100, 46, 64, 72],
    L: [104, 90, 106, 48, 65, 74], XL: [110, 96, 112, 50, 66, 76], XXL: [118, 104, 120, 52, 67, 78],
  },
  women: {
    XS: [80, 62, 86, 36, 58, 60], S: [84, 66, 90, 37, 59, 62], M: [88, 70, 94, 38, 60, 64],
    L: [94, 76, 100, 40, 61, 66], XL: [100, 82, 106, 42, 62, 68], XXL: [106, 88, 112, 44, 63, 70],
  },
} as const;
export const SIZE_FIELDS = ["Chest", "Waist", "Hip", "Shoulder", "Sleeve length", "Garment length"];

/* ---------- Promotions (configurable campaign system) ---------- */
export interface Promo {
  id: string;
  enabled: boolean;
  /** show after N ms on page OR after scrolling this fraction of the page, whichever first */
  delayMs: number;
  scrollDepth: number;
  /** routes where the promo may appear (prefix match) */
  routes: string[];
  photo: Photo;
  eyebrow: string;
  title: string;
  body: string;
  cta: { label: string; to: string };
  /** days before it may be shown again after dismissal; Infinity = never */
  snoozeDays: number;
  startsAt?: string;
  endsAt?: string;
}

export const PROMOS: Promo[] = [
  {
    id: "aw27-launch",
    enabled: false,
    delayMs: 18000,
    scrollDepth: 0.55,
    routes: ["/"],
    photo: 60,
    eyebrow: "Autumn / Winter 2027",
    title: "The Quiet Hour has arrived",
    body: "Our new season of coats, knitwear and evening tailoring is now in store.",
    cta: { label: "Explore the collection", to: "/shop/collections/seasonal" },
    snoozeDays: 7,
    endsAt: "2027-03-31",
  },
  {
    id: "limited-gown",
    enabled: false,
    delayMs: 25000,
    scrollDepth: 0.8,
    routes: ["/shop/women"],
    photo: 72,
    eyebrow: "Limited edition",
    title: "The Silk Column Gown",
    body: "Made once, in a run of forty. Each gown is numbered by hand.",
    cta: { label: "View the gown", to: "/product/silk-column-gown-women" },
    snoozeDays: Infinity,
  },
];

/* ---------- Discounts (demo) ---------- */
export const DISCOUNTS: Record<string, { pct: number; label: string; minSubtotal?: number }> = {
  NOIR10: { pct: 10, label: "10% house welcome" },
  FIRST15: { pct: 15, label: "15% first order", minSubtotal: 10000 },
};

export const SHIPPING = {
  freeAbove: 5000,
  standard: 250,
  express: 600,
};

/* ---------- Information pages ---------- */
export const INFO_PAGES: Record<string, { title: string; intro: string; sections: { h: string; p: string }[] }> = {
  "about": {
    title: "About NOIR",
    intro: "NOIR is a fashion house founded in 2026 on a single conviction: that elegance lives in the details most people never see.",
    sections: [
      { h: "The house", p: "We design small collections for men and women, produced in limited runs with mills and workshops we visit in person." },
      { h: "Our makers", p: "Our wool comes from Biella, our leather from tanneries in Tuscany and our cotton from long-staple growers. Each piece is checked by hand before it leaves the atelier." },
    ],
  },
  contact: {
    title: "Contact",
    intro: "Our client advisors are available Monday to Saturday, 10:00 to 19:00 IST.",
    sections: [
      { h: "Client care", p: "Write to us through the form on this page once it is connected to a support inbox. This storefront is a frontend demonstration, so no message is sent yet." },
      { h: "Flagship", p: "Appointments at the atelier can be requested through client care." },
    ],
  },
  "customer-care": {
    title: "Customer care",
    intro: "Everything you need to know about your order, from the moment you place it.",
    sections: [
      { h: "Orders", p: "You will receive a confirmation once payment is captured by a live payment provider. In this demonstration store, orders are recorded only in your browser." },
      { h: "Alterations", p: "Complimentary hemming is offered on tailored trousers. Request it from your order page after delivery." },
    ],
  },
  shipping: {
    title: "Shipping and delivery",
    intro: "Complimentary standard delivery on orders above ₹5,000 across India.",
    sections: [
      { h: "Standard", p: "3–5 working days. ₹250 for orders below ₹5,000." },
      { h: "Express", p: "1–2 working days in metro cities. ₹600." },
      { h: "Packaging", p: "Each order arrives in recycled ivory boxes wrapped in tissue, sealed with the NOIR star." },
    ],
  },
  returns: {
    title: "Returns and exchanges",
    intro: "Returns and exchanges are accepted within 15 days of delivery.",
    sections: [
      { h: "Condition", p: "Items must be unworn, with original tags and packaging." },
      { h: "Exchanges", p: "Exchange sizes and colours free of charge, subject to availability." },
      { h: "Refunds", p: "Refunds are issued to the original payment method within 7 working days of inspection." },
    ],
  },
  "size-guide": {
    title: "Size guide",
    intro: "Measurements are body measurements in centimetres. Open any product page for the full interactive chart in cm or inches.",
    sections: [
      { h: "How to measure", p: "Measure over light clothing with a soft tape held level. Chest at the fullest point; waist at the natural waistline; hip at the widest point." },
      { h: "Between sizes", p: "For tailored pieces choose the larger size. For knitwear, choose your usual size." },
    ],
  },
  privacy: {
    title: "Privacy policy",
    intro: "This demonstration store keeps your bag, wishlist and preferences only in your browser's local storage.",
    sections: [
      { h: "What we store", p: "Bag contents, wishlist, recently viewed items, dismissed promotions and demo orders. Nothing is sent to a server." },
      { h: "Clearing your data", p: "Clear your browser's site data to remove everything stored by NOIR." },
    ],
  },
  terms: {
    title: "Terms and conditions",
    intro: "These terms describe the use of the NOIR demonstration storefront.",
    sections: [
      { h: "Demo mode", p: "No payment is processed and no goods are shipped. Prices are shown for demonstration in Indian Rupees." },
      { h: "Imagery", p: "Photography is used under the Unsplash License for demonstration purposes." },
    ],
  },
};
