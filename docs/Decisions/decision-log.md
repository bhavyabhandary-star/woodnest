# Decision log

Every decision about scope, stack and rules goes here, newest last. "Owner" says whose call it was:
**Bhavya** (my decision), **Claude** (proposed by Claude, accepted by me), **Brief** (fixed by the evaluation brief).

| # | Date | Decision | Owner | Why | Replaces |
|---|---|---|---|---|---|
| D01 | 15 Dec | Stack: Next.js + TypeScript + Tailwind (Vercel), Express + Prisma (Render), PostgreSQL on Neon | Bhavya | Matches PLAN.md; free tiers; one language end to end | - |
| D02 | 15 Dec | Repo lives in `WoodNest/woodnest`, separate from my notes and docx files in `WoodNest/` | Claude | Brief wants the repo built from an empty folder; keeps private notes out of a public repo | - |
| D03 | 15 Dec | PLAN.md and CLAUDE.md committed before any code (first commit) | Brief | Evaluators check the plan came first | - |
| D04 | 15 Dec | Currency INR, whole rupees stored as integers (no paise) | Bhavya | All prices are whole rupees; integers avoid rounding errors | - |
| D05 | 15 Dec | Payment: **Stripe Checkout in test mode**, behind a `PaymentProvider` interface with a **simulated** provider as fallback. The app picks Stripe only when `STRIPE_SECRET_KEY` is set and starts with `sk_test_` | Bhavya (Stripe), Claude (fallback) | My notes chose Stripe; test mode takes no real money, so it meets the brief's "fake payment" rule. Fallback keeps the demo working if Stripe keys or the network fail | PLAN.md said "simulated payment screen (no Stripe)". CLAUDE.md rule "No real payment provider" to be reworded to "Stripe test mode only, never live keys" after sign-off |
| D06 | 15 Dec | Orders are created as `PENDING_PAYMENT` before the shopper pays, and become `PAID` only when the server confirms payment with Stripe (never because the browser says so). Stock is reduced and the cart emptied only at that moment | Claude | Stops a shopper from faking a paid order by opening the success URL | - |
| D07 | 15 Dec | Expected delivery saved on the order as a window: `expectedDeliveryFrom` = order date + 5 days, `expectedDeliveryTo` = order date + 10 days | Brief + Claude | Brief says 5 to 10 days; saving both ends shows the full promise | - |
| D08 | 15 Dec | Assembly = Rs 499 x quantity, per cart line, only when that line's toggle is on | Brief | Checklist B06 and B07 | - |
| D09 | 15 Dec | 30-day returns: policy shown on every product page and order page. A **Request return** button appears on a delivered order for 30 days after delivery; admin approves or rejects. Built after FR01 to FR08 | Bhavya | My notes list 30-day returns; builds customer confidence like Pepperfry/IKEA | - |
| D10 | 15 Dec | Auth: email + password (bcrypt), JWT in an httpOnly cookie. Browser calls the API only through the Next.js rewrite `/api/*`, so the cookie is first-party and works in incognito | Bhavya (PLAN.md) | Third-party cookies are blocked in private windows | - |
| D11 | 15 Dec | Product images: drawn SVG illustrations per category stored in the repo, with an optional `imageUrl` an admin can paste | Claude | No copyright risk from scraped photos; never breaks on the live site | - |
| D12 | 15 Dec | Prisma 6 (not 7) | Claude | Stable, well documented, no driver-adapter setup; fewer surprises on Render | - |
| D14 | 15 Dec | Docs organised into folders: PRD, Architecture, Component, Wireframes, Decisions, Audit_Logs | Bhavya | Easier to find each kind of document in the demo | Flat docs/00-07 files |
| D13 | 15 Dec | Analytics: our own `Event` table in Postgres plus an admin "Store stats" card; no third-party tracker | Claude | No extra account or cookie banner; the evaluator can see the rows | - |

## Open questions

| # | Question | Default if no answer |
|---|---|---|
| Q1 | Should Cash on Delivery also be offered (no Stripe step)? | No, Stripe test card only (plus the simulated fallback) |
| Q2 | Should a shopper be able to cancel an order before it ships? | Yes, while status is `PLACED` |

## Sign-off

| File | Status | Comment |
|---|---|---|
| Component/design-tokens.md | Approved (15 Dec) | |
| Component/component-inventory.md | Approved (15 Dec) | |
| Wireframes/wireframes.md | Approved (15 Dec) | |
| Architecture/sitemap.md | Approved (15 Dec) | |
| Architecture/erd.md | Approved (15 Dec) | |
| Architecture/api-routes.md | Approved (15 Dec) | |
| Architecture/analytics-spec.md | Approved (15 Dec) | |
