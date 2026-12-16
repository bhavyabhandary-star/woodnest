# WoodNest

An online furniture store built for LEAP AI Residency Evaluation 1, from an empty folder with Claude Code.
Shoppers check delivery for their pincode, pick furniture, add assembly and pay in test mode. Admins manage products, serviceable pincodes and orders.

- **Live store:** https://woodnest-black.vercel.app
- **API health:** https://woodnest-api.onrender.com/health (free Render server: the first request after a quiet spell can take about a minute)
- **Repo:** https://github.com/bhavyabhandary-star/woodnest

## Tech stack

| Layer | Technology | Hosting |
|---|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS 4 | Vercel |
| Backend | Express 5, TypeScript, Zod validation | Render (free) |
| Database | PostgreSQL via Prisma 6 | Neon (Singapore) |
| Auth | Email + password (bcrypt), JWT in an httpOnly cookie, first-party through a Next.js `/api` rewrite | |
| Payment | Stripe Checkout in **test mode**, with a built-in simulated payment as fallback | |

See [docs/](docs/README.md) for the PRD, architecture, ERD, API routes, site map, wireframes, components, decisions and build log.

## What is built

- Sign up, log in, log out. Roles (USER / ADMIN) stored in the database and checked on the server.
- Catalogue from PostgreSQL with search and filters (room, category, material, price) and sorting. A page per room.
- Product page with length × width × height in cm, material, finish, stock, pincode check and delivery dates.
- Cart saved per user in the database, with an assembly toggle per line (₹499 × quantity).
- Checkout: the server re-checks the pincode, the cart and stock, prices everything from the database, saves the order with its delivery window (order date + 5 to + 10 days), then takes a test payment.
- Order history and order detail (your own orders only; someone else's order id gives "not found"), cancel before shipping.
- Admin: dashboard, add/edit products (with live preview), manage pincodes, move orders through shipped/delivered/cancelled.

## Run it locally

You need Node 22+ and a PostgreSQL database (a free Neon project works).

```powershell
cd backend
copy .env.example .env   # then fill in the values
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev              # API on http://localhost:4000
```

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev              # store on http://localhost:3000
```

## Deploy

1. **Render:** New > Blueprint > this repo. It reads [render.yaml](render.yaml). Enter `DATABASE_URL`, `DIRECT_URL`, `FRONTEND_URL` and (optional) `STRIPE_SECRET_KEY`. The build runs the database migrations.
2. **Vercel:** Add New > Project > this repo, root directory `frontend`, env var `BACKEND_URL` = the Render URL.
3. Set Render's `FRONTEND_URL` to the Vercel URL so Stripe sends shoppers back to the right site.

## Tests

Run against the live URL on 16 Dec 2026 (scripted through the Vercel site, so the /api rewrite and login cookie were exercised too). To re-check by hand before submitting.

| # | Check | Result |
|---|---|---|
| 1 | A new shopper can sign up; logging in with a wrong password shows "Wrong email or password." | Pass |
| 2 | Searching "sofa" returns only sofas; filtering Study + teak returns only matching products | Pass |
| 3 | Pincode 560001 shows "Delivers to Bengaluru" with dates 5 and 10 days from today | Pass |
| 4 | Pincode 999999 shows "Sorry, we don't deliver to 999999 yet" | Pass |
| 5 | Wrong use: checkout to 999999 is blocked by the server even when called directly (PINCODE_NOT_SERVICEABLE) | Pass |
| 6 | Wrong use: checkout with an empty cart is blocked ("Your cart is empty.") | Pass |
| 7 | 2 sofas with assembly + 1 desk without: assembly adds ₹998 (499 × 2) only for the sofas | Pass |
| 8 | Paying (simulated) saves the order as Placed/Paid with expected delivery from +5 to +10 days, and empties the cart | Pass |
| 9 | Wrong use: logged-out visitor opening /cart is sent to /login; a shopper calling an admin API gets 403 | Pass |
| 10 | Wrong use: opening another user's order id returns "Order not found" (404) | Pass |
| 11 | Admin adds a product and it appears in the store; admin edits its price | Pass |
| 12 | Wrong use: a shopper can't cancel an order once the admin has marked it shipped | Pass |
