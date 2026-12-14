# NOIR — Luxury fashion storefront (frontend)

React 18 + Vite + TypeScript + Tailwind CSS v4, Framer Motion, Lenis smooth scroll, Zustand (persisted), Lucide icons.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Theme
Warm boutique theme taken from tihari.com/shop and the supplied `noir-store` design: cream `#FEFAF1`, sand `#F2EADE`, espresso `#251712`, champagne `#D2B27C`, gold `#C69E58`; Cormorant Garamond + Inter; italic champagne accents in headlines; split campaign hero; outlined category chips. Tokens live in `src/index.css` (`@theme`).

## What's inside
- Opening intro (once per session, skippable, off for reduced motion): wordmark unveil → campaign opens full screen → AW27 announcement. `src/components/IntroPromo.tsx`.
- Collections: `/collections` editorial index and `/collections/:id` campaign pages (The Quiet Hour, The Evening Edit, Riviera Noon, Signature, Essentials, Limited Edition) with full-bleed hero, story, asymmetric gallery, shop grid and next-collection link. Data in `src/data/collections.ts`.
- Cinematic homepage: layered hero (supplied NOIR logo as oversized wordmark, campaign image, copy) with pointer depth, scroll parallax, mask reveals; category rooms; AW27 campaign with scroll-driven horizontal sequence; new arrivals; lookbook with hotspots + full-screen gallery; brand story; newsletter.
- Catalogue `/shop/:dept/:category` for Men, Women, Accessories, Collections — filters (category, price, size, colour, availability), five sorts, URL-synced state, clear all, mobile filter sheet.
- Search overlay (live results, keyboard navigation, recent/popular searches, recently viewed, categories) and `/search?q=` results page. Searches names, categories, collections, descriptions, colours and SKU.
- Product pages: gallery with hover zoom, detail crop, swipe, full screen; colour/size/quantity; size guide (cm/in); accordions; reviews with distribution, sorting, filtering and a validated submission form (photo upload).
- Bag drawer (quantity, size change, discount codes `NOIR10`, `FIRST15`, free-delivery progress), checkout with validation, demo order confirmation, order history, wishlist.
- Promotion system: `src/data/content.ts → PROMOS` (delay, scroll depth, routes, schedule, snooze).

## Honest limits (frontend only)
- **No payments are processed.** Checkout is clearly labelled demo mode. To go live, add a server endpoint that creates a Razorpay/Stripe order and open the provider's checkout; set e.g. `VITE_PAYMENT_PROVIDER` and a publishable key.
- **No accounts, newsletter or review backend.** Bag, wishlist, reviews, subscriptions and orders persist in `localStorage` (`noir-shop-v1`). Connect Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) to replace them.
- Sample reviews are labelled "Sample" in the UI.
- Photography is hotlinked from Unsplash (Unsplash License) as stand-ins; replace with NOIR's own shoot before launch. Campaign imagery is rendered monochrome by CSS (`.editorial`).
- Logo PNGs in `public/brand/` were extracted from the supplied logo file.

SPA fallbacks for deep links on refresh: `public/_redirects` (Netlify) and `vercel.json` (Vercel). Vite dev/preview handle it automatically.
