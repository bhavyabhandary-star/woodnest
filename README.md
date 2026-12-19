# WoodNest

An online furniture store built for LEAP AI Residency Evaluation 1, from an empty folder with Claude Code.
Shoppers check delivery for their pincode, pick furniture, add assembly and pay in test mode. Admins manage products, serviceable pincodes and orders.

- **Live store:** https://woodnest-black.vercel.app
- **Classic design:** https://woodnest-classic.vercel.app (the earlier design, deployed from the git tag `backup-furniture-portal-2026-12-18` as a separate Vercel project; it uses the same backend and database as the live store and is not redeployed when `main` changes)
- **API health:** https://woodnest-api.onrender.com/health (free Render server: the first request after a quiet spell can take about a minute)
- **Repo:** https://github.com/bhavyabhandary-star/woodnest
- **Evaluation pack:** [Eval/](Eval/README.md): feature checklist, 87 test cases, automated tests (`npm run eval`) and the latest [results](Eval/results.md)

At a glance: 34 products across four rooms, 48 serviceable pincodes, simulated payment, AI Room Helper (RAG), a shop assistant chat, 3D product views, themed collections and a 3D scroll-story Showroom.

## Tech stack

| Layer | Technology | Hosting |
|---|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS 4; coffee, chocolate and gold theme (Cormorant Garamond + Inter); Motion and GSAP ScrollTrigger for animation | Vercel |
| Backend | Express 5, TypeScript, Zod validation | Render (free) |
| Database | PostgreSQL via Prisma 6 | Neon (Singapore) |
| Auth | Email + password (bcrypt), JWT in an httpOnly cookie, first-party through a Next.js `/api` rewrite | |
| Payment | Built-in **simulated payment** on the live site (no real money); Stripe Checkout in test mode switches on only if an `sk_test_` key is set | |

See [docs/](docs/README.md) for the PRD, [competitor analysis](docs/PRD/competitor-analysis.md), [architecture](docs/Architecture/overview.md), [AI Room Helper RAG design](docs/Architecture/rag-design.md), [flow diagrams](docs/Flow_Diagrams/README.md) (request flow, shopper journey, checkout and payment, order statuses, login and roles, AI flows), ERD, API routes, site map, wireframes, components, decisions and build log.

## What is built

- Sign up, log in, log out. Roles (USER / ADMIN) stored in the database and checked on the server.
- One login for everyone: an admin is sent straight to `/admin` after logging in. The shop's account menu has no Admin link, the same as real stores.
- Catalogue from PostgreSQL with search (each word is matched separately across name, room, category, material, finish and description, so "study table" finds study desks) and filters (room, category, material, price) and sorting. A page per room.
- Product page with length × width × height in cm, material, finish, stock, pincode check and delivery dates.
- Cart saved per user in the database, with an assembly toggle per line (₹499 × quantity).
- Checkout: the server re-checks the pincode, the cart and stock, prices everything from the database, saves the order with its delivery window (order date + 5 to + 10 days), then takes a test payment.
- Order history and order detail (your own orders only; someone else's order id gives "not found"), cancel before shipping.
- Admin: dashboard, add/edit products (with live preview), manage pincodes, move orders through shipped/delivered/cancelled.

### Extras (beyond FR01 to FR08)

- **AI Room Helper** (`/room-helper`): enter room type, size in cm, style and budget. Retrieval first: the server picks in-stock products from the database that fit the room (each piece at most half the floor) and the budget, ranked by meaning with pgvector + Voyage embeddings when that key is set, or by keywords otherwise. Then Claude (Sonnet 5.5, structured output) chooses 3 or 4 of those and says why. Its picks are checked against the list, the budget and the floor space before they are shown. Without an AI key it falls back to the best-ranked matches and says so.
- **Reviews with an AI summary**: only shoppers who bought a product can review it (one review each, editable). Once a product has 3 reviews, Claude (Haiku 5.5) writes a short "Customers say" summary with tags, labelled as AI-generated.
- **Design Your Room** (`/design-room`, in the main menu): a 3D living room built with React Three Fiber. It starts with the Aranya sofa, Kaveri coffee table and Tala TV unit, and any living-room piece with a model can be added (sofas including the L-shape, armchair, coffee table, TV unit, bookshelf). Each model is drawn from the product's real length, width and height in cm and coloured by its finish. Drag to move (snaps to 5 cm, stays inside the walls), rotate in 90° steps, set the room size, see overlaps in red and the share of floor used, then add everything to the cart. The layout is saved in the browser. Living-room product pages have a "See it in a 3D room" button.
- **Product photos and interactive images**: all 34 products have photos Bhavya generated with an AI image tool from prompts that give each product's exact size, wood and finish ([prompts](docs/Component/product-image-prompts.md)); they are labelled as AI-generated on the product page. Tapping a product picture draws its length, height and depth over it. Products with storage have a second photo that opens the piece: "Open the doors" (wardrobe), "Open the drawer(s)" (bedside table, dresser), "Lift the storage" (queen bed), with a cross-fade. In Design Your Room, the TV unit's doors drop open in 3D.
- **Themed collections**: Traveller, Chess Club, Wizard's Library, Artist's Studio and Luxury, at `/collections`, with theme chips on the shop page and "Part of" chips on product pages. 10 new themed pieces (the chess table has a playable board in its 3D view).
- **Shop assistant (chat)**: "Ask WoodNest" button on shopper pages. On a product page it pops up "Goes well with this" picks and care tips for that material. It answers care, delivery, assembly, returns and payment questions from a small knowledge base (retrieval over our own notes, `backend/src/lib/assistantKb.ts`), finds products ("dining chairs under 20k"), checks pincodes, and suggests what goes with your cart. Picks have "+ Add" buttons.
- **Finish and fabric preview**: wood finish swatches (and fabric colours on upholstered pieces) morph the 3D model live. A real photo is shown instead when one exists named `<slug>--<finish>.jpg` in `frontend/public/products`.
- **3D product view**: all 34 products have a "3D view" tab, and tapping the product photo plays it: the model opens up (doors swing, drawers slide, the storage bed lifts), measurement lines draw in, then it turns slowly. Models use a drawn wood-grain texture, a linen weave and soft studio lighting. The model is drawn to the listed size and finish; you can turn and zoom it, open its doors and drawers (they swing and slide with a short stagger), show measurement lines that draw in with labels, and glide to a close-up. Each piece stands in a room like the photos (oak floorboards, limewash wall), with a satin finish on wood and sheen on fabric. Every 3D model was checked against its photo; pieces with a distinctive shape have their own model (Yatra trunk table, Safar X-leg desk, Jadugar arched bookcase, Rajmahal carved bed, Wazir wingback, Neem cane-back chair, Shatranj chessboard top).
- **Showroom** (`/showroom`, in the main menu): a dark, editorial scroll story for the Neem Lounge Armchair. The chair is drawn in 3D from simple shapes at its real 78 × 80 × 88 cm; it floats gently and leans toward the pointer, and scrolling turns it to its side profile, takes it apart into frame, seat, back and pillow, puts it back together and ends on "View the chair". Text uses only the product's listed facts and WoodNest's rules (₹499 assembly, 5 to 10 day delivery). The 3D loads lazily with resolution capped at 1.5×; a line drawing shows while it loads or without WebGL; reduced-motion settings stop the floating and snap between poses; the layout works down to 360 px. Space Grotesk headings and Inter body text, background #0B0C10, accent #F2A65A. Presentation only: it links into the existing product page and Design Your Room.
- **Wishlist**: heart on every product, `/wishlist` page, move to cart.
- **30-day returns**: a delivered order shows "Request a return" for 30 days. Admin approves (refund marked, stock restored) or rejects on `/admin/returns`.
- **Use my location** at checkout: with the shopper's permission, the browser location is turned into a pincode and city (BigDataCloud's free client-side lookup). It is used once and not stored.

**How the AI runs on the live site:** semantic search (Voyage embeddings in pgvector) is on for the Room Helper. Claude is built in and tested, but the live site runs **without Anthropic API credit by choice** (a paid add-on separate from a Claude subscription). Without it, the Room Helper still retrieves and ranks products with Voyage and explains each pick from product data (style match, size and share of the floor, total against budget), clearly labelled "Explained from product data". Review summaries only appear when Claude is available; otherwise the reviews show on their own. Adding credit to the same key turns both Claude features on with no code change. After a billing or key error the server stops calling Claude for 30 minutes, so pages stay fast.

**Sample data note:** the seed adds 11 sample reviews from three demo buyer accounts (`demo-buyer-N@woodnest.test`) with sample delivered orders, so the review summary can be shown in the demo. They are seeded test data, not real customers.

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

**Automated (17 Dec 2026):** the [Eval pack](Eval/README.md) has 69 automated tests (53 API tests that follow a shopper and the admin end to end, and 16 page checks) plus 14 UI cases. All 83 pass on the live site; see [Eval/results.md](Eval/results.md). To run them:

```powershell
cd backend
npm run eval          # needs the backend on :4000 and frontend on :3000, or set EVAL_API_URL / EVAL_WEB_URL
npm run eval:cleanup  # removes the test shoppers, orders and products
```

The hand-run checks below were done first, on 16 and 17 Dec.

Run against the live URL on 16 Dec 2026 (scripted through the Vercel site, so the /api rewrite and login cookie were exercised too). To re-check by hand before submitting.

### Main tests (the brief's 8 to 10)

| # | Check | Result |
|---|---|---|
| 1 | A new shopper can sign up; logging in with a wrong password shows "Wrong email or password." | Pass |
| 2 | Searching "sofa" returns only sofas; filtering Study + teak returns only matching products | Pass |
| 4 | Pincode 999999 shows "999999 isn't a valid Indian pincode"; a real but unserved pincode (792001) shows "valid pincode in Lohit, Arunachal Pradesh, but we don't deliver there yet" with the list of cities | Pass |
| 5 | Wrong use: checkout to 999999 is blocked by the server even when called directly (PINCODE_NOT_SERVICEABLE) | Pass |
| 6 | Wrong use: checkout with an empty cart is blocked ("Your cart is empty.") | Pass |
| 7 | 2 sofas with assembly + 1 desk without: assembly adds ₹998 (499 × 2) only for the sofas | Pass |
| 8 | Paying (simulated) saves the order as Placed/Paid with expected delivery from +5 to +10 days, and empties the cart | Pass |
| 9 | Wrong use: logged-out visitor opening /cart is sent to /login; a shopper calling an admin API gets 403 | Pass |
| 10 | Wrong use: opening another user's order id returns "Order not found" (404) | Pass |
| 11 | Admin adds a product and it appears in the store; admin edits its price | Pass |

### More checks

| # | Check | Result |
|---|---|---|
| 3 | Pincode 560001 shows "Delivers to Bengaluru" with dates 5 and 10 days from today | Pass |
| 12 | Wrong use: a shopper can't cancel an order once the admin has marked it shipped | Pass |
| 13 | Wishlist: logged-out call gets 401; saving twice keeps one row; move to cart empties the wishlist and adds to cart | Pass |
| 14 | Wrong use: reviewing a product you haven't bought is refused (NOT_A_BUYER); after buying, the review posts and the count goes up | Pass |
| 15 | Wrong use: a return before delivery is refused; after delivery it is accepted once, and a second request is refused | Pass |
| 16 | Admin approves the return: payment shows Refunded and the stock goes back up by one; a shopper calling the admin returns API gets 403 | Pass |
| 17 | Room Helper (study, 300 × 280 cm, ₹60,000): 4 picks totalling ₹47,496, 27% of the floor, all within budget | Pass |
| 18 | Wrong use: Room Helper with ₹1,000 says nothing fits; a 50 cm room is refused with "Room length must be at least 150 cm" | Pass |

Tests 13 to 18 ran on the live site on 16 Dec (AI keys not yet set, so the Room Helper used its non-AI fallback). Test accounts were deleted afterwards.
