# WoodNest build plan

Written on Tue 15 Dec 2026, before any Claude Code prompting.
Submission closes Fri 18 Dec, 8:00 PM IST. Target: submitted by 5:00 PM.

## Goal

A deployed online furniture store where a shopper can check delivery for their pincode,
pick furniture, add assembly and buy with a fake payment, and an admin can manage products,
serviceable pincodes and orders. Beyond the minimum, WoodNest's main feature is an
AI Room Helper that suggests products that fit a real room and budget.

## Stack and why

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js + TypeScript + Tailwind, on Vercel | Fast to build pages, easy deploy |
| Backend | Express + TypeScript, on Render | Keeps business rules (pincode, assembly, delivery date) in one server |
| Database | PostgreSQL (Neon, with pgvector) + Prisma | Relational data for users, carts, orders; vectors for the Room Helper in the same DB |
| Auth | Email + password (bcrypt), JWT in an httpOnly cookie | Frontend calls the API through a Next.js rewrite (`/api/*`), so the cookie is first-party and works in incognito |
| Payment | Simulated payment screen (no Stripe) | Brief says fake payment; nothing to leak |
| AI | LLM API + embeddings, keys only in Render env vars | Room Helper and review summary |

## Data model (first draft)

User (role: USER | ADMIN), Product (room, category, lengthCm, widthCm, heightCm, material,
finish, price, stock, imageUrl, embedding), Pincode (code, city, active), CartItem (user,
product, qty, assembly), Order (user, pincode, address, subtotal, assemblyFee, total,
paymentStatus, expectedDeliveryDate), OrderItem (order, product, qty, unitPrice, assembly),
Review (user, product, rating, text), ReviewSummary (product, summary, tags), WishlistItem.

## Steps

### Step 1 – Tue night: set up and deploy a skeleton
- Empty folder, git init, this PLAN.md and CLAUDE.md committed first.
- Accounts: GitHub (public repo), Vercel, Render, Neon, LLM provider.
- Next.js and Express "hello world" deployed; frontend calls a backend `/health` route.
- Start saving every Claude Code session with /export into logs/.
- Done when: the live Vercel URL shows data from the Render API in a private window.

### Step 2 – Wed: all required features
1. Prisma schema, migration, seed: 20+ products (5+ per room: living, bedroom, dining,
   study), 15+ serviceable pincodes, one admin and one shopper login.
2. Sign up, log in, log out; roles enforced on the server.
3. Catalogue from the DB with search (name) and filters (room, category, material, price).
4. Product page: L x W x H in cm, material, finish, price, pincode check, expected delivery range.
5. Cart in the DB per user, with an assembly toggle per item (Rs 499 x quantity).
6. Checkout: address + pincode (server re-checks pincode), fake payment, order saved with
   expected delivery date (order date + 5 to 10 days), cart cleared.
7. Order history (own orders only) and order detail.
8. Admin: add/edit products, manage pincodes, see all orders.
- Done when: checklist sections A, B and C pass on the live URL.

### Step 3 – Thu: extensions, in this order
1. Roles and private pages hardened (admin URL, other user's order id, logged-out redirects).
2. AI Room Helper: user enters room type, size (L x W in cm), style, budget. Server filters
   products in SQL (room, fits the room, in stock), ranks by vector similarity to the style,
   then the LLM picks 3 to 4 and explains why. Prices and total are computed by the server,
   not by the AI.
3. Shop by room pages with material and price filters.
4. Reviews and ratings, with the AI "Customers say" summary once a product has 3+ reviews.
5. Wishlist, then "Use my location", if time allows.
- Done when: each feature's "done when" line in the brief passes on the live URL.

### Step 4 – Fri, by 5 PM: test, document, submit
- Run the full checklist in a private window on the live URL; fix failures.
- README: live URL, stack, database, extras beyond the minimum, 8 to 10 tests with Pass/Fail
  including wrong use.
- Check logs/ and the repo history for keys or passwords.
- Demo script for 6 minutes + likely questions; rehearse with a timer.
- Push before 8:00 PM. Saturday morning: open the live URL to wake the Render server.

## Risks
- Render free tier sleeps after inactivity (first request can take ~1 minute): warm it up
  before testing and before the demo.
- Cross-site cookies are blocked in private windows: avoided with the Next.js `/api` rewrite.
- AI provider outage or quota: Room Helper falls back to the SQL-ranked products without the AI text.

## Changes since this plan was written

The plan above is kept as it was on Tue 15 Dec, before prompting. What changed, and why, is recorded here
(details in [docs/Decisions/decision-log.md](docs/Decisions/decision-log.md)).

| Date | Change | Why |
|---|---|---|
| 15 Dec | Added a Phase 0 before coding: PRD, design tokens, components, wireframes, site map, ERD, API routes, analytics spec, decision log, signed off before code | I wanted the design agreed before building |
| 15 Dec | Payment: Stripe Checkout in test mode, with the simulated payment kept as a fallback (instead of simulated only) | My notes chose Stripe; test mode takes no real money; the fallback keeps the demo safe |
| 15 Dec | Orders are saved as "awaiting payment" and only become paid when the server confirms the payment | Stops anyone faking a paid order from the browser |
| 15 Dec | Added 30-day returns and order cancellation before shipping to the extensions | Customer confidence, like the big furniture stores |
| 16 Dec | Step 1 and Step 2 done a day early: everything required is live and tested | Moved straight on to Step 3 extensions |
