# WoodNest PRD

Version 2.0, 18 Dec 2026 (as built and submitted). Replaces v1.1. Word copy: WoodNest_PRD_v2.docx.

*LEAP AI Residency, Evaluation 1. Version 2.0 updates v1.0 (15 Dec 2026) to match the application that was built, deployed and submitted on 18 Dec 2026. Live store: https://woodnest-black.vercel.app. Repository: https://github.com/bhavyabhandary-star/woodnest.*

# 1. Product overview

WoodNest is an AI-enabled online furniture store. Shoppers find furniture by search, room, themed collection or an AI Room Helper, check that WoodNest delivers to their pincode, add optional assembly, pay with a simulated payment and follow their order to delivery. Administrators manage products, serviceable pincodes, orders and returns.

| Item | Status on 18 Dec 2026 |
|---|---|
| Frontend | Next.js 16 + TypeScript + Tailwind CSS 4 on Vercel |
| Backend | Express 5 + TypeScript + Zod on Render |
| Database | PostgreSQL (Neon) through Prisma 6, with pgvector |
| Payment | Built-in simulated payment (Pay / Fail). Stripe test mode is in the code and switches on only with an `sk_test_` key |
| AI | Voyage embeddings (retrieval) for the Room Helper and the Ask WoodNest assistant. Claude is built in but switched off on the live site (no Anthropic API credit, by choice) |
| Catalogue | 34 products across Living, Bedroom, Dining and Study; 48 serviceable pincodes in 14 cities |
| Testing | Eval pack: 80 test cases (68 automated + 12 UI), all passing on the live site on 17 Dec |

# 2. Problem statement

Furniture is large and is not delivered everywhere. Before buying, shoppers need exact sizes, materials and finishes, whether their pincode is served, and when the item will arrive. Shoppers also struggle to picture whether a piece fits their room. The store needs a simple admin workflow to keep products, delivery coverage, orders and returns up to date.

# 3. Goals and success criteria

| Goal | Success measure | Result |
|---|---|---|
| End-to-end online shopping | A shopper can register, browse, search, view a product, add to cart, pay (simulated) and see order history | Met |
| Clear delivery rules | An invalid or unserved pincode is blocked with a clear message, in the UI and on the server | Met |
| Useful furniture details | Every product shows L × W × H in cm, material and finish | Met |
| Delivery and assembly | Delivery window of 5 to 10 days saved on each order; assembly adds ₹499 per item | Met |
| Catalogue administration | Admin adds or edits a product and it appears in the store | Met |
| Seed data | 20+ products across four rooms; 15+ serviceable pincodes | Met (34 products, 48 pincodes) |
| AI beyond a plain store | Catalogue-grounded Room Helper and assistant that never invent products or prices | Met (retrieval-only on live) |

# 4. Users and roles

| User | Can do |
|---|---|
| Visitor | Browse, search, filter, view products, check a pincode, use the Room Helper and Ask WoodNest, view collections and Design Your Room |
| Shopper (role USER) | Everything a visitor can, plus cart, wishlist, checkout, order history, delivery tracker, cancel before shipping, request a return, review a bought product |
| Admin (role ADMIN) | Dashboard stats; add, edit and hide products; add, pause and resume pincodes; see all orders and move them through shipping; approve or reject returns |

Roles are stored in the database and checked on the server for every protected request, not only hidden in the UI.

# 5. User and admin flow

The diagram below shows the shopper journey (left) and the admin workflow (right) as built. Admin actions feed the shopper side: new products appear in the store, the pincode list drives the pincode check and checkout, and order status changes move the shopper's delivery tracker. Detailed flows (request path, checkout and payment, order lifecycle, auth and roles, AI flows) are in [docs/Flow_Diagrams/](../Flow_Diagrams/README.md).

![WoodNest shopper and admin flow](../Flow_Diagrams/woodnest-user-admin-flow.png)

Mermaid source: [07-user-and-admin-flow.md](../Flow_Diagrams/07-user-and-admin-flow.md).

# 6. Functional requirements

## 6.1 Core requirements (brief FR01 to FR08)

| ID | Requirement | Acceptance criteria | Status |
|---|---|---|---|
| FR01 | Registration and login | A new shopper can register and log in; a wrong password is rejected. Passwords are bcrypt-hashed; the session is a JWT in an httpOnly cookie | Done |
| FR02 | Catalogue from the database | Products load from PostgreSQL, not hard-coded UI data | Done |
| FR03 | Search and filter | Search by name, room, category, material or description, each word matched separately ("study table" finds study desks); filter by room, category, material, price and collection; sort | Done |
| FR04 | Product details | Page shows L × W × H in cm, material, finish, price, stock, photos and a 3D view | Done |
| FR05 | Shopping cart | Cart is stored in the database per user and survives logout and login | Done |
| FR06 | Checkout | Server re-checks pincode, cart and stock, prices from the database, saves the order, then takes a simulated payment | Done |
| FR07 | Order history | Shoppers see only their own orders; another user's order id returns "Order not found" | Done |
| FR08 | Admin management | Admin can add and edit products; a new product appears in the store | Done |

## 6.2 WoodNest rules

| ID | Rule | How it is met | Status |
|---|---|---|---|
| WR1 | Dimensions, material, finish on every product | Length, width, height in cm stored per product and shown on cards and product pages | Done |
| WR2 | Pincode check before ordering | Two steps: is it a real Indian pincode (6 digits, real postal region, India Post lookup when reachable), and is it on the admin-managed serviceable list. Each failure has its own message | Done |
| WR3 | Unserved pincode blocks the order | Checked again on the server at checkout (`PINCODE_NOT_SERVICEABLE`), even if the API is called directly | Done |
| WR4 | Expected delivery 5 to 10 days | Saved on the order as a window: order date + 5 to + 10 days | Done |
| WR5 | Assembly ₹499 per item | Toggle per cart line; adds ₹499 × quantity for that line | Done |
| WR6 | Seed data | 34 products across four rooms; 48 pincodes across 14 cities | Done |

## 6.3 Extensions built

| ID | Extension | What was built | Status |
|---|---|---|---|
| FR09 | Roles and private pages | `requireAuth` and `requireAdmin` on the server; cart, checkout, orders and wishlist need login; admin APIs return 403 to shoppers. One login for everyone: admins land on `/admin` after login, and the shop menu has no Admin link (19 Dec) | Done |
| FR10 | Shop by room | A page per room with material and price filters | Done |
| FR11 | 30-day returns | Delivered orders show "Request a return" for 30 days; admin approves (refund marked, stock restored) or rejects | Done |
| FR12 | AI Room Helper (RAG) | Room type, size in cm, style and budget. Server filters in-stock products that fit the room and budget, ranks them with Voyage embeddings in pgvector (keyword fallback), and returns 3 to 4 picks with a server-computed total and share of floor. On live, picks are explained from product data and labelled so | Done |
| FR13 | Reviews and AI summary | Only buyers can review (one each, editable). At 3+ reviews Claude writes a labelled "Customers say" summary; hidden on live while Claude is off | Done (summary off on live) |
| FR14 | Wishlist | Heart on every product, wishlist page, move to cart | Done |
| FR15 | Use my location | At checkout, with permission, browser location fills city and pincode; used once, not stored | Done |
| FR16 | Ask WoodNest assistant | Chat on every shopper page. Answers care, delivery, assembly, returns and payment questions from a 13-note knowledge base (retrieved, with source shown), finds products, checks pincodes, suggests pairings on product pages | Done |
| FR17 | Themed collections | Traveller, Chess Club, Wizard's Library, Artist's Studio and Luxury; 10 themed products; theme chips on shop and product pages | Done |
| FR18 | 3D product view and finish swap | Every product has a 3D model drawn at its real size; doors and drawers open, measurement lines draw in; 6 wood finishes and 6 fabrics recolour the model live | Done |
| FR19 | Design Your Room | 3D living room: add pieces at real size, drag (5 cm snap), rotate, set room size, overlaps shown in red, share of floor used, add all to cart | Done |
| FR20 | Cart fly-in and delivery tracker | Add-to-cart animation; truck tracker along a dated 5-stage route, moved by the order status | Done |
| FR21 | Admin dashboard and returns | Orders and revenue today and last 7 days, waiting to ship, open returns, low stock; returns page | Done |
| FR22 | Showroom (3D scroll page) | A `/showroom` 3D scroll page for the demo | In progress on a branch, not in the submitted build |

# 7. Business rules

- Prices and totals are always computed on the server from the database. Money is stored as whole rupees (INR).
- A product can be ordered only when the delivery pincode is real and on the active serviceable list.
- Assembly costs ₹499 × quantity for each line where it is selected.
- Orders are saved as `PENDING_PAYMENT` and become `PLACED` + `PAID` only when the server confirms payment. Stock goes down then, and comes back on cancellation or an approved return.
- Order statuses: `PENDING_PAYMENT → PLACED → SHIPPED → DELIVERED`, or `CANCELLED`. Shoppers can cancel only before shipping; admins can cancel until delivery.
- Returns can be requested once, within 30 days of delivery.
- Payment is simulated on the live site. Live Stripe keys are refused by the code; only `sk_test_` keys switch Stripe on.
- A shopper can only see and change their own cart, wishlist and orders.
- AI never decides product facts, prices, totals, fit or availability; those come from the database and server logic.

# 8. Data model (as built)

| Entity | Key fields / purpose |
|---|---|
| User | Name, email, bcrypt password hash, role (USER / ADMIN) |
| Product | Name, slug, description, price, room, category, length/width/height cm, material, finish, stock, image, active flag, embedding (pgvector) |
| Pincode | Pincode, city, state, active flag; the serviceable list |
| CartItem | User, product, quantity, assembly selected |
| Order | User, order number, status, payment status and provider, address, pincode, subtotal, assembly total, total, delivery window from/to, delivered at |
| OrderItem | Order, product, quantity, price and name snapshot, assembly |
| WishlistItem | User, product |
| Review / ReviewSummary | Rating 1 to 5 and text from buyers; cached AI summary with model name |
| ReturnRequest | Order, reason, status (REQUESTED / APPROVED / REJECTED), admin note |

The full ERD is in [erd.md](../Architecture/erd.md).

# 9. AI and RAG design

- **Knowledge sources:** the WoodNest product catalogue (database rows with Voyage `voyage-4-lite` 512-dim embeddings in pgvector) and a 13-note store knowledge base for the assistant.
- **Retrieval first:** SQL filters (room, stock, budget, floor fit: each piece at most half the floor) and vector similarity select at most 12 candidates. Keyword ranking takes over if the Voyage rate limit is hit; query embeddings are cached.
- **Generation (optional):** when Anthropic credit is present, Claude Sonnet 5.5 chooses 3 to 4 picks from the candidates with structured output, and Claude Haiku 5.5 writes review summaries and assistant wording. The server re-checks every pick against the candidate list, the budget and the floor space.
- **Live mode (by choice):** no Anthropic credit. The Room Helper explains picks from product data ("Explained from product data"), the assistant shows the retrieved note with its source, and review summaries are hidden. Adding credit turns Claude on with no code change; after a billing or key error the server pauses Claude calls for 30 minutes.
- **No invented facts:** names, prices, sizes, materials and stock always come from the database; if nothing fits, the helper says so.

Full design: [rag-design.md](../Architecture/rag-design.md).

# 10. Non-functional requirements

| Area | Requirement as built |
|---|---|
| Security | bcrypt passwords; JWT in httpOnly cookie; secrets in environment variables and kept out of git with `.gitignore`; role and ownership checks on the server; Zod input validation; HTTPS |
| Reliability | Products, carts and orders persist in Neon; payment and stock changes run in one transaction; clear error messages |
| Usability | Responsive layout (no sideways scroll at 375 px); clear pincode and checkout messages |
| Performance | 3D code loads only where used; embeddings cached; Claude calls paused after errors |
| Privacy | Location only on click, used once and not stored; no third-party tracker |
| Deployment | Vercel frontend, Render backend (Blueprint), Neon database; browser calls the API through the Next.js `/api` rewrite so the login cookie is first-party |

# 11. Changes since v1.0

| Area | v1.0 (15 Dec) | v2.0 as built (18 Dec) | Why |
|---|---|---|---|
| Payment | Simulated, Stripe test mode if used | Simulated on live; Stripe test mode in code, off | Simpler, reliable demo; no keys needed (D28) |
| AI | Claude + Voyage RAG | Voyage retrieval only on live; Claude built in but off | No Anthropic API credit, by choice (D22) |
| Pincodes | 15+ in a list | Real-pincode check plus serviceable list of 48 | Real pincodes were shown the same message as typos (D29) |
| Catalogue | 20+ products | 34 products, including 10 themed pieces | Collections extension (D33) |
| Product images | Drawn illustrations | AI-generated photos labelled as such, plus 3D models | Better product presentation (D23, D27) |
| New extensions | – | Ask WoodNest, collections, 3D view, finish swap, Design Your Room, tracker, fly-in, admin dashboard | Built on 16 and 17 Dec after the core passed |
| Testing | 8 to 10 README checks | Eval pack with 80 cases, all passing | Repeatable proof before submission (D36) |

Every change is recorded with its owner in [decision-log.md](../Decisions/decision-log.md).

# 12. Out of scope

Real payments; a real delivery partner; coupons; multiple saved addresses; image upload by admins (they paste an image URL); real customer reviews (11 seeded sample reviews from demo buyer accounts are disclosed as test data).

# 13. Release acceptance and submission

| Item | Status |
|---|---|
| All eight core features work on the live URL in a private window | Pass |
| Delivery, dimensions, assembly and seed-data rules | Pass |
| Live URL (public, no passcode) | https://woodnest-black.vercel.app |
| Public GitHub repo built from an empty folder | https://github.com/bhavyabhandary-star/woodnest |
| CLAUDE.md, PLAN.md, README.md | In the repo |
| logs/ (Claude Code /export, secrets removed) | In the repo, re-exported 18 Dec |
| Eval pack (80 cases) | `Eval/`, all pass |
| Submitted | 18 Dec 2026, 8:12 AM IST |
