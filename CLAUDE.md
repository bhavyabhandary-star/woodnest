# CLAUDE.md – WoodNest

## What this project is
WoodNest is an online furniture store built for LEAP AI Residency Evaluation 1.
Shoppers check delivery for their pincode, pick furniture, add assembly and buy with a fake payment.
Admins manage products, serviceable pincodes and orders. Follow PLAN.md for the order of work.

## Stack
- `frontend/`: Next.js (App Router), TypeScript, Tailwind. Deployed on Vercel.
- `backend/`: Express, TypeScript, Prisma, PostgreSQL (Neon). Deployed on Render.
- The frontend calls the backend only through the Next.js rewrite `/api/*`, never a hard-coded Render URL.

## Business rules (never break these)
- Every product has lengthCm, widthCm, heightCm, material and finish, and the UI shows all of them.
- An order to a pincode not in the active serviceable list is blocked on the server with a clear message,
  not only in the UI.
- Expected delivery date = order date + 5 to 10 days, saved on the order.
- Assembly costs Rs 499 per unit, only for items where it is selected (499 x quantity).
- Prices and totals are always calculated on the server from the database. Never trust prices sent by the browser.
- Payment is test mode only: Stripe Checkout with an sk_test_ key, or the built-in simulated payment when no Stripe key is set. Never live keys, never store card data. An order is paid only after the server confirms it with Stripe.
- Cart, checkout, orders and wishlist need login. A user can only read their own cart and orders.
- Admin routes check role = ADMIN on the server.

## AI features
- AI output never invents products, prices or sizes. The server picks candidates from the database,
  the AI only chooses among them and explains. Totals are computed in code.
- Label AI text in the UI (for example "AI-generated from customer reviews").
- If the AI call fails, show a useful non-AI result instead of an error page.

## Secrets
- Keys and passwords only in `.env` files (git-ignored) and Vercel/Render environment variables.
- Keep `.env.example` with names and no values.
- Never print secrets in logs or commit them. Check logs/ before every push.

## How to work
- Make small changes, one feature at a time, and tell me which files you changed and why.
- Ask before adding a new dependency or changing the database schema.
- After each feature, give me the steps to test it by hand, including one wrong-use case.
- Use plain language in explanations; I need to explain every part in my demo.
- Seed data lives in `backend/prisma/seed.ts` and can be re-run safely.
