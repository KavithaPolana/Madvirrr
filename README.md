# MADVIRA Storefront Prototype (Colourful Redesign · v2)

Local interactive prototype for the MADVIRA streetwear storefront built with **React 18, Vite, TypeScript, Tailwind CSS, Zustand, React Router v7, and Framer Motion**, paired with a local Express API proxy (`server/index.mjs`) for the **AI Stylist** and **Experimental Virtual Trial Room**.

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the frontend dev server (and optional AI proxy on port 3001):
   ```bash
   npm run dev
   npm run server
   ```
3. Build for production:
   ```bash
   npm run build
   ```
4. Run tests:
   ```bash
   npx vitest run
   ```

## Folder Structure

- `public/logo.png` — Circular Madvira **M** mark with gold edge.
- `src/styles/` — v2 Light/Dark CSS variables (`#FFFBF5` / `#120C2E`, `#FF5A1F`, `#0E8F8A`, `#3B2BB5`, `#F5B335`, `#D6264D`, pastel panels `--p1`–`--p5`), `Bricolage Grotesque 800`, and `Inter` typography.
- `src/data/` — 4-piece MADVIRA T-shirt seed catalog, categories, hero slides, and provisional demo policies.
- `src/components/` — Announcement bar, 3-zone floating pill Header (with `A` / `A+` / `A++` text-size switch), `#1B1340` Footer with rotating `"BE BOLD • BE MAD • BE YOU"` badge, `MadViraKeys`, `AiStylistSection`, `ReviewsSection` (swaying hanging tags), `SalesPopup`, `ProductCard`, `CartDrawer`, `AuthModal`, and `VirtualTrialModal`.
- `src/pages/` — Home (`/`), `/shop` (Grid/List & Sort), `/ai-stylist`, `/collections`, `/product/:category/:slug`, `/checkout`, `/account`, `/about`, `/contact`, `/blogs`, `/reviews`, policy pages, and 404.
- `server/index.mjs` — Server-side `POST /api/stylist` (Gemini API free tier + catalog validation + offline fallback) and `POST /api/vton`.

## What Is Mocked

- **Catalog & Pricing:** 4 oversized tees (`Rs. 1,499`, MRP `Rs. 4,999`, `70% off`, `S`–`XXL`).
- **Reviews & Sales Popup:** Seeded reviews (`[to add]` placeholders for unconfirmed text) and simulated live order popups.
- **Auth & Checkout:** 1-click local demo login and simulated Razorpay prepaid checkout; no passwords or PII are persisted to `localStorage`.
- **Policies & Brand Copy:** Marked provisional placeholders where client confirmation is pending.
