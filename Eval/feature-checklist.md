# WoodNest feature checklist

Status as of 17 Dec 2026, after the run in [results.md](results.md). "Auto" means at least one automated test covers it; test IDs are in [test-cases.md](test-cases.md).

## A. Core requirements (FR01–FR08)

| ID | Feature | Acceptance criteria | Tests | Auto | Status |
|---|---|---|---|---|---|
| FR01 | User registration / login | Users can register and authenticate | TC-AUTH-01…07 | Yes | ✅ Pass |
| FR02 | Product catalogue | Products load from PostgreSQL | TC-CAT-01…03 | Yes | ✅ Pass |
| FR03 | Search / filter | Search by name, room or category; each word is matched separately ("study table") | TC-SRCH-01…08 | Yes | ✅ Pass |
| FR04 | Product details | Dimensions, material, finish and price | TC-PDP-01…02 | Yes | ✅ Pass |
| FR05 | Shopping cart | Cart persists per user in database | TC-CART-01…06 | Yes | ✅ Pass |
| FR06 | Checkout | Simulated payment and order creation | TC-CHK-01…05 | Yes | ✅ Pass |
| FR07 | Order history | Users see their own orders | TC-ORD-01…03 | Yes | ✅ Pass |
| FR08 | Admin management | Admin can add and edit products | TC-ADM-01…08 | Yes | ✅ Pass |

## B. WoodNest-specific rules

| Rule | How it is checked | Tests | Status |
|---|---|---|---|
| Dimensions L × W × H in cm on every product | Every product has whole-number cm sizes | TC-CAT-03, TC-PDP-01 | ✅ Pass |
| Pincode validated before ordering | Valid / invalid / not-served messages, and the server blocks checkout | TC-PIN-01…04, TC-CHK-01 | ✅ Pass |
| Expected delivery 5–10 days | Window is exactly +5 and +10 days on the check and on the order | TC-PIN-01, TC-CHK-04 | ✅ Pass |
| Assembly ₹499 per item | 2 units with assembly add ₹998; turning it off removes it | TC-CART-02, TC-CART-04 | ✅ Pass |
| At least 20 products across 4 rooms | 34 products, all four rooms | TC-CAT-01, TC-CAT-02 | ✅ Pass |
| At least 15 serviceable pincodes | Active pincodes ≥ 15 | TC-ADM-07 | ✅ Pass |
| Payment is fake, not real money | Live checkout reports `SIMULATED` | TC-CHK-04 | ✅ Pass |

## C. Security and data rules

| Rule | Tests | Status |
|---|---|---|
| Password hash never sent to the browser | TC-AUTH-03 | ✅ Pass |
| Guests can't use the cart or admin | TC-CART-01, TC-ADM-01 | ✅ Pass |
| Shoppers can't reach admin | TC-ADM-01 | ✅ Pass |
| A shopper can't see or change another shopper's cart or order | TC-CART-06, TC-ORD-02 | ✅ Pass |
| Prices come from the database, not the browser | TC-CHK-04 (total equals DB price) | ✅ Pass |
| Stock goes down on payment and back on cancel / approved return | TC-CHK-04, TC-ORD-03, TC-ADM-08 | ✅ Pass |
| Secrets stay out of git (`.env` ignored, `.env.example` names only) | Manual: `git ls-files \| findstr .env` shows only `.env.example` | ✅ Checked |

## D. Extra features

| Feature | Tests | Auto | Status |
|---|---|---|---|
| AI Room Helper (RAG): picks fit room and budget | TC-RAG-01…02 | Yes | ✅ Pass |
| Shop assistant chatbot: pairings, care, pincode, budget search | TC-AST-01…03 | Yes | ✅ Pass |
| Themed collections (5), every product in one | TC-COL-01, TC-WEB-05…06 | Yes | ✅ Pass |
| Wishlist | TC-WISH-01 | Yes | ✅ Pass |
| Reviews | TC-REV-01 | Yes | ✅ Pass |
| Order lifecycle: cancel, ship, deliver, return, refund | TC-ORD-03, TC-ADM-08 | Yes | ✅ Pass |
| Failed payment keeps the cart | TC-CHK-03 | Yes | ✅ Pass |
| All pages load, 404 page, /api proxy | TC-WEB-01…15 | Yes | ✅ Pass |
| 3D product viewer (drag, zoom, doors/drawers, measurements) | TC-UI-01…03 | Manual | ✅ Pass (run 3) |
| Finish and fabric swap in 3D | TC-UI-04 | Manual | ✅ Pass (run 3) |
| Design Your Room (true-size 3D room) | TC-UI-05 | Manual | ✅ Pass (run 3) |
| Add to cart, mobile layout | TC-UI-06…07 | Manual | ✅ Pass (run 3) |
| Coffee, chocolate and gold look across shop, Showroom and admin (presentation only) | TC-UI-14 | Manual | ✅ Pass (run 5) |
| One login for everyone: admins are sent to /admin after login; the shop menu has no Admin link (19 Dec) | TC-UI-15…16, TC-AUTH-07 | Manual | ⏳ To check on live before the demo |
| Showroom: scroll-story 3D presentation of the Neem Lounge Armchair (presentation only; links into the existing product page and Design Your Room) | TC-WEB-16, TC-UI-13 | Both | ✅ Pass (run 4) |

## E. Deployment

| Item | Check | Status |
|---|---|---|
| Frontend on Vercel | https://woodnest-black.vercel.app, all page checks pass live | ✅ |
| Backend on Render | https://woodnest-api.onrender.com, all API tests pass live | ✅ |
| Database | Neon PostgreSQL with pgvector | ✅ |
