# System overview

```mermaid
flowchart LR
  B["Shopper's browser"] -->|"pages + /api/* calls"| V["Next.js on Vercel"]
  V -->|"rewrite /api/* (same-origin, cookie stays first-party)"| R["Express API on Render"]
  R -->|Prisma| N[("PostgreSQL on Neon")]
  R -->|"test-mode Checkout Session"| S["Stripe (test mode)"]
  B -.->|"pays on Stripe's page, test card"| S
  R -.->|"Phase 3: Room Helper + review summaries"| A["Claude API + Voyage embeddings"]
```

| Part | Job | Where the code is |
|---|---|---|
| Next.js frontend | Pages, forms, shows data; never decides prices | `frontend/src/app`, `frontend/src/components` |
| Login redirect | Sends logged-out visitors to /login for private pages | `frontend/src/proxy.ts` |
| Express API | All business rules: auth, pincode, pricing, assembly, delivery dates, payment checks, roles | `backend/src/routes`, `backend/src/lib/rules.ts` |
| Prisma + Postgres | Stores users, products, pincodes, carts, orders | `backend/prisma/schema.prisma` |
| Payments | Stripe test mode or simulated fallback | `backend/src/lib/payments.ts` |

## What happens when a shopper places an order

1. Checkout page sends the address to `POST /api/orders/checkout`.
2. The server checks the pincode is on the active list, the cart isn't empty and everything is in stock, then prices the cart from the Product table.
3. It saves an Order (`PENDING_PAYMENT`) with its items, assembly fee and the delivery window (today + 5 to today + 10).
4. Stripe: the server creates a test Checkout Session and the browser goes to Stripe's page. After paying with a test card, Stripe sends the shopper back and the page calls `POST /api/orders/:id/confirm`; the server asks Stripe whether it was paid.
5. Once paid, in one transaction: order becomes `PLACED` / `PAID`, stock goes down, the bought items leave the cart.
