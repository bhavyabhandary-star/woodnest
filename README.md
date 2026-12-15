# WoodNest

An online furniture store built for LEAP AI Residency Evaluation 1, from an empty folder with Claude Code.
Shoppers check delivery for their pincode, pick furniture, add assembly and pay in test mode. Admins manage products, serviceable pincodes and orders.

- **Live store:** _to be added after deploy_
- **API health:** _to be added after deploy_ (`/health`)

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

_To be filled in on Friday: 8 to 10 checks with Pass/Fail, including wrong use._
