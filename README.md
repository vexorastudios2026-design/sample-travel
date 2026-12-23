# SAMPLE TRAVEL — Explore More. Travel Better.

A modern, agency-grade **demo travel packages & holiday booking** website built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **SQLite (`node:sqlite`)**.

> **Demo Notice:** All packages, prices, reviews, bookings, payments, contact details, and policy documents in this repository use clearly labelled **DEMO DATA / DEMO TEMPLATES**. No real payments, card numbers, CVVs, or OTPs are collected or processed.

---

## Features Implemented

- **All 11 Public Pages + Protected Admin Console**
  1. Home (`/`) — cinematic hero, search bar, featured destinations, popular packages, India & International showcases, Why Choose Us, demo customer reviews, newsletter, footer
  2. Explore Destinations (`/destinations`) — 6 India + 5 International destinations with region filtering
  3. All Travel Packages (`/packages`) — search, destination, category, region filters, and currency-aware sorting
  4. Package Details (`/packages/[slug]`) — image gallery, overview, hotel & transport details, inclusions/exclusions, day-by-day itinerary, available dates, adult/child pricing, sticky booking widget
  5. About Us (`/about`)
  6. Contact Us (`/contact`) — working enquiry form saved to DB, placeholder email & WhatsApp links
  7. Booking Checkout (`/checkout`) — 5-step direct booking & server-verified Demo Payment Mode
  8. Booking Confirmation (`/booking/[ref]`) — verified receipt, printable view, failed payment retry flow
  9. Privacy Policy (`/privacy-policy`) — Demo Template
  10. Terms & Conditions (`/terms`) — Demo Template
  11. Cancellation & Refund Policy (`/cancellation-policy`) — Demo Template
  12. Admin Login (`/admin/login`) & Protected Dashboard (`/admin`) — KPIs, booking search/filter/status updates, package add/edit/archive CRUD, enquiries management

- **Dual-Currency Engine (`INR ₹` & `AED د.إ`)**
  - Visible header toggle synced across pages, checkout, summaries, and receipts
  - Every package stores its original base currency and price
  - Demo exchange rate (`1 AED = ₹23.00 INR`, configurable via `NEXT_PUBLIC_DEMO_AED_TO_INR_RATE`)
  - Explicit estimate disclosure everywhere a converted price is shown
  - Server-side authoritative price recalculation during booking creation

- **Payment-Ready Architecture (Demo Sandbox Mode)**
  - Separate India (`INR`) and UAE (`AED`) gateway route placeholders
  - Server-side HMAC-SHA256 signature verification helper (`src/lib/payment.ts`)
  - Zero card numbers, CVVs, or OTP fields collected anywhere
  - Test outcomes: **Simulate Success** (`VERIFIED_DEMO`), **Simulate Failure**, **Leave Pending**, plus retry

---

## Project Structure

```text
sample-travel/
├── public/images/                 # Locally hosted editorial hero + 11 destination photos
├── supabase/schema.sql            # PostgreSQL / Supabase migration blueprint
├── .env.example                   # Environment variable template
└── src/
    ├── app/
    │   ├── page.tsx               # Home
    │   ├── destinations/          # Explore Destinations
    │   ├── packages/              # Catalog + [slug] Package Details
    │   ├── about/                 # About Us
    │   ├── contact/               # Contact Us
    │   ├── checkout/              # 5-step Booking Checkout
    │   ├── booking/[ref]/         # Confirmation / Retry Receipt
    │   ├── privacy-policy/        # Demo Privacy Template
    │   ├── terms/                 # Demo Terms Template
    │   ├── cancellation-policy/   # Demo Cancellation Template
    │   ├── admin/                 # Protected Dashboard + /login
    │   └── api/                   # REST APIs (public + protected admin CRUD)
    ├── components/                # Shared UI, Logo, CurrencyProvider, Checkout, Admin
    └── lib/                       # db.ts, auth.ts, currency.ts, payment.ts, email.ts, validation.ts
```

---

## Local Setup & Run

Requires **Node.js 22 LTS+** (uses built-in `node:sqlite`).

```bash
npm install
cp .env.example .env.local
npm run build
npm run start
```

Open `http://localhost:3000`.

### Default Local Demo Admin Credentials
- **Email:** `admin@gmail.com`
- **Password:** `admin123`

> Override `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD` in `.env.local` before deploying publicly.

---

## Database & Production Migration

- **Local Demo:** Automatically creates and seeds `data/sample-travel.db` (excluded from Git via `.gitignore`).
- **Production PostgreSQL / Supabase:** Apply `supabase/schema.sql` to your PostgreSQL database, swap the query adapter in `src/lib/db.ts`, and configure `DATABASE_URL` / Supabase keys.

---

## Environment Variables

See `.env.example` for all supported variables:
- `NEXT_PUBLIC_DEMO_AED_TO_INR_RATE`
- `SQLITE_DB_PATH`
- `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`
- `FORCE_SECURE_COOKIES`
- `DEMO_PAYMENT_MODE`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `UAE_GATEWAY_MERCHANT_ID`, `UAE_GATEWAY_API_KEY`, `UAE_GATEWAY_WEBHOOK_SECRET`
- `RESEND_API_KEY`, `EMAIL_FROM`

---

## Payment Gateway Integration Notes

Live gateways are intentionally disabled when `DEMO_PAYMENT_MODE=true`. To enable production payments:
1. Keep all live keys exclusively in server-side environment variables.
2. Wire `createOrder` calls inside `POST /api/bookings` for INR (e.g., Razorpay) and AED (e.g., Telr / Stripe UAE).
3. Verify webhook/callback signatures server-side using `verifyHmacSignature` in `src/lib/payment.ts`.
4. Set `DEMO_PAYMENT_MODE=false` and `FORCE_SECURE_COOKIES=true`.

---

## Deployment

For serverless hosts like Vercel or Netlify, switch from local SQLite (`data/sample-travel.db`) to a persistent managed Postgres database (Supabase, Neon, or Railway Postgres), set your environment variables in the dashboard, and run `npm run build`.
