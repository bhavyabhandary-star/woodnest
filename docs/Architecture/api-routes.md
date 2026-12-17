# API routes

Express on Render. The browser always calls `/api/...` on the Vercel site; Next.js forwards it to the backend.
Access: **P** public, **S** logged-in shopper (own data only), **A** admin. Errors are JSON `{ "error": "message", "code": "..." }`.

## Health and auth

| Method | Path | Access | Does | Tables |
|---|---|---|---|---|
| GET | `/health` | P | `{ status: "ok", time }` | - |
| POST | `/api/auth/register` | P | Create shopper (role always USER), set cookie | User +1 row |
| POST | `/api/auth/login` | P | Check password, set cookie. Wrong password → 401 "Wrong email or password." | - |
| POST | `/api/auth/logout` | P | Clear cookie | - |
| GET | `/api/auth/me` | S | Current user + cart count | - |

## Catalogue and delivery

| Method | Path | Access | Does |
|---|---|---|---|
| GET | `/api/products?q=&room=&category=&material=&minPrice=&maxPrice=&sort=` | P | Active products from Postgres, filtered and sorted |
| GET | `/api/products/facets` | P | Lists of rooms, categories, materials and price range for filters |
| GET | `/api/products/:slug` | P | One product + 4 from the same room |
| GET | `/api/pincodes/:code/check` | P | `{ serviceable, city, deliveryFrom, deliveryTo, message }` |

## Cart (S)

| Method | Path | Does | Tables |
|---|---|---|---|
| GET | `/api/cart` | Lines with prices from Product, assembly fees, totals | - |
| POST | `/api/cart` `{ productId, quantity, assembly }` | Add, or raise quantity if already there; checks stock | CartItem +1 or update |
| PATCH | `/api/cart/:itemId` `{ quantity?, assembly? }` | Change qty or assembly; only your own row | CartItem update |
| DELETE | `/api/cart/:itemId` | Remove your own row | CartItem -1 |

## Checkout and orders (S)

| Method | Path | Does | Tables |
|---|---|---|---|
| POST | `/api/orders/checkout` `{ fullName, phone, addressLine, city, pincode }` | Blocks unserved pincode (400 `PINCODE_NOT_SERVICEABLE`) and empty cart (400 `EMPTY_CART`); prices from DB; creates order `PENDING_PAYMENT`; returns Stripe Checkout URL, or a simulated payment token | Order +1, OrderItem +n |
| POST | `/api/orders/:id/confirm` | Server asks Stripe if the session is paid (or accepts the simulated payment). Then: status PLACED, PAID, stock down, cart emptied, in one transaction. Safe to call twice | Order, Product.stock, CartItem |
| POST | `/api/orders/:id/simulate` `{ outcome: "success" | "failure" }` | Fallback provider only | Order |
| POST | `/api/payments/stripe/webhook` | P (signed by Stripe) | Backup confirmation if the shopper closes the tab after paying | Order |
| GET | `/api/orders` | Your orders only | - |
| GET | `/api/orders/:id` | Your order, else 404 (we don't reveal other people's orders exist) | - |
| POST | `/api/orders/:id/cancel` | Only while PLACED (Q2) | Order |
| POST | `/api/orders/:id/return` `{ reason }` | Only if DELIVERED within 30 days (Phase 4) | ReturnRequest +1 |

## Admin (A)

| Method | Path | Does |
|---|---|---|
| GET | `/api/admin/stats` | Counts for the dashboard |
| GET / POST | `/api/admin/products` | List all (incl. inactive) / create |
| GET / PATCH | `/api/admin/products/:id` | Read / edit |
| GET / POST | `/api/admin/pincodes` | List / add |
| PATCH / DELETE | `/api/admin/pincodes/:id` | Toggle active, edit / remove |
| GET | `/api/admin/orders?status=` | All orders |
| PATCH | `/api/admin/orders/:id` `{ status }` | Ship, deliver, cancel |
| GET / PATCH | `/api/admin/returns`, `/api/admin/returns/:id` `{ status: APPROVED\|REJECTED, adminNote? }` | List returns; approve (refund + restock) or reject |

## Extras (built 16 Dec)

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/api/wishlist` | S | Saved products and their ids |
| POST / DELETE | `/api/wishlist/:productId` | S | Save (idempotent) / remove |
| POST | `/api/wishlist/:productId/move-to-cart` | S | Returns the cart |
| GET | `/api/products/:slug/reviews` | P | Average, count, reviews, AI summary, canReview |
| POST | `/api/products/:slug/reviews` `{ rating, text }` | S, buyers only | 403 NOT_A_BUYER otherwise |
| POST | `/api/orders/:id/return` `{ reason }` | S, own order | Delivered and within 30 days, once |
| POST | `/api/room-helper` `{ room, lengthCm, widthCm, style, budget }` | P | Retrieval + Claude picks |

## Later phases

| Method | Path | Access | Phase |
|---|---|---|---|
| POST | `/api/events` `{ name, props }` | P | 5 |

## Shop assistant

| Method | Path | Auth | What it does |
|---|---|---|---|
| GET | /api/assistant/product/:slug | Public | Pairings and care notes for a product (shown when a shopper opens it) |
| POST | /api/assistant/chat | Public (uses cart if logged in) | Answers a question: pincode check, "what goes with", product search, or knowledge-base answer with sources |
| GET | /api/products/collections | Public | Themed collections with piece counts and starting price |
