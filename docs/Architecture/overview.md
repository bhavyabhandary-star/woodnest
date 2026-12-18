# System overview

```mermaid
flowchart LR
  B["Shopper's browser"] -->|"pages + /api/* calls"| V["Next.js on Vercel"]
  V -->|"rewrite /api/* (same-origin, cookie stays first-party)"| R["Express API on Render"]
  R -->|"Prisma + raw SQL"| N[("PostgreSQL on Neon, with pgvector")]
  R -->|"embed products and shopper's style text"| Y["Voyage embeddings"]
  R -.->|"optional: only when API credit is set"| A["Claude API (Room Helper picks, review summaries, assistant wording)"]
  R -.->|"optional: only when an sk_test_ key is set"| S["Stripe (test mode)"]
  B -->|"Use my location: lat/long to pincode, on click only"| G["BigDataCloud reverse geocode"]
```

Solid lines run on the live site. Dotted lines are built and tested but switched off on the live site by choice:
payment uses the **built-in simulated payment** (no Stripe key set), and the Room Helper explains its picks from product data
(no Claude credit). See decisions D05, D22 and D28 in the [decision log](../Decisions/decision-log.md).

| Part | Job | Where the code is |
|---|---|---|
| Next.js frontend | Pages, forms, shows data; never decides prices | `frontend/src/app`, `frontend/src/components` |
| Look and motion | Coffee, chocolate and gold theme set by design tokens in `globals.css` (D38). Motion fades sections in on scroll; GSAP ScrollTrigger drives the Showroom chair | `frontend/src/app/globals.css`, `frontend/src/components/Reveal.tsx`, `frontend/src/app/template.tsx` |
| 3D views | Design Your Room (a living room with real-size furniture) and the 3D product view, drawn with React Three Fiber from each product's cm sizes and finish. Runs only in the browser and loads only when opened | `frontend/src/components/room3d`, `frontend/src/app/design-room` |
| Login redirect | Sends logged-out visitors to /login for private pages | `frontend/src/proxy.ts` |
| Express API | All business rules: auth, pincode, pricing, assembly, delivery dates, payment checks, roles, returns | `backend/src/routes`, `backend/src/lib/rules.ts` |
| Prisma + Postgres | Users, products (with embeddings), pincodes, carts, orders, wishlist, reviews, review summaries, returns | `backend/prisma/schema.prisma`, [ERD](erd.md) |
| Payments | Simulated payment on the live site (pay or fail buttons); Stripe test mode only if an `sk_test_` key is set | `backend/src/lib/payments.ts`, `backend/src/routes/orders.ts` |
| AI Room Helper (RAG) | SQL + pgvector retrieval, fit and budget checks in code, optional Claude picks | `backend/src/routes/roomHelper.ts`, `backend/src/lib/ai.ts`, [RAG design](rag-design.md) |
| Review summary | Claude Haiku summary at 3+ reviews, labelled AI-generated (needs Claude credit) | `backend/src/lib/reviewSummary.ts` |
| Shop assistant (chat) | "Ask WoodNest" button: pairings and care tips for the open product, answers from a 13-note knowledge base (Voyage vectors or keywords), product search by budget/room/category/material, pincode checks. Works without Claude | `backend/src/routes/assistant.ts`, `backend/src/lib/assistantKb.ts`, `frontend/src/components/ShopAssistant.tsx` |
| Themed collections | 5 themes; membership is a slug list on the server, filtered with `?collection=` | `backend/src/lib/collections.ts`, `frontend/src/app/collections` |
| Showroom | `/showroom` scroll story: procedural 3D Neem Lounge Armchair whose pose (turn, explode, camera) is blended from five scroll keyframes; lazy-loaded canvas, DPR ≤ 1.5, SVG fallback, reduced-motion support. Reads the product from the existing API; no new backend code | `frontend/src/app/showroom`, `frontend/src/components/showroom` |
| Evaluation pack | Feature checklist, test cases, automated API and page tests (`npm run eval`) | [`Eval/`](../../Eval/README.md) |

## Where secrets live

`DATABASE_URL`, `JWT_SECRET`, `VOYAGE_API_KEY` and the optional `ANTHROPIC_API_KEY` / `STRIPE_SECRET_KEY` are set in Render's
environment settings, and `BACKEND_URL` in Vercel's. Locally they sit in `.env` files that git ignores. `.env.example` lists
the names with no values.

## What happens when a shopper places an order

1. Checkout page sends the address to `POST /api/orders/checkout`.
2. The server checks the pincode is on the active list, the cart isn't empty and everything is in stock, then prices the cart from the Product table (assembly = Rs 499 x quantity on lines where it's switched on).
3. It saves an Order (`PENDING_PAYMENT`) with its items, assembly fee and the delivery window (today + 5 to today + 10).
4. **Simulated payment (live):** the shopper sees a test payment screen and chooses pay or fail. The page calls `POST /api/orders/:id/simulate`. The server checks it is the shopper's own order and still waiting for payment, re-checks stock and records a `SIM-...` payment reference. A failed payment cancels the order and leaves the cart as it was.
   **Stripe (only with a test key):** the server creates a test Checkout Session, the shopper pays on Stripe's page with a test card, and the server asks Stripe whether it was paid before going on.
5. Once paid, in one transaction: order becomes `PLACED` / `PAID`, stock goes down, the bought items leave the cart.

## What happens when a shopper clicks Add to cart

The page sends `POST /api/cart` with the product id, quantity and the assembly choice. The server checks the login cookie,
that the product is active and in stock, and that the new quantity is not more than the stock (or the per-item limit).
If the product is already in that user's cart, it adds to the quantity on that `CartItem` row; if not, it creates a row with
the user id, product id, quantity and assembly flag. It replies with the updated cart, and the cart count in the header goes up.
