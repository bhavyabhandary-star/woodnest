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
| D13 | 15 Dec | Analytics: our own `Event` table in Postgres plus an admin "Store stats" card; no third-party tracker | Claude | No extra account or cookie banner; the evaluator can see the rows | - |
| D14 | 15 Dec | Docs organised into folders: PRD, Architecture, Component, Wireframes, Decisions, Audit_Logs | Bhavya | Easier to find each kind of document in the demo | Flat docs/00-07 files |
| D15 | 16 Dec | Room Helper is retrieval first, then generation: SQL filters (room, stock, budget, floor fit) and pgvector similarity pick at most 12 candidates; Claude may only choose from those; server re-checks budget and floor share | Claude, from Bhavya's RAG brief | Claude can't invent products or prices; works without AI too | Letting the model search the whole catalogue |
| D16 | 16 Dec | Models: Claude Sonnet 5.5 for the Room Helper (with server-side refusal fallback), Claude Haiku 5.5 for review summaries; Voyage voyage-4-lite 512-dim embeddings | Bhavya (plan) | Quality where it matters, cheap for short summaries | One model for both |
| D17 | 16 Dec | Reviews only from buyers with a paid order; summary only at 3+ reviews, labelled AI-generated | Claude | Trust; a summary of one review is misleading | Open reviews |
| D18 | 16 Dec | Seed 11 sample reviews from demo buyer accounts, disclosed in the README as test data | Claude | The AI summary needs reviews to show in the demo | Showing an empty state |
| D19 | 16 Dec | "Use my location" via the browser Geolocation API + BigDataCloud client-side reverse geocode, only on click, nothing stored | Claude | Free, no key, no server-side location data | Google Maps API (needs a key and billing) |
| D20 | 16 Dec | Prisma transaction timeout raised to 20 s | Claude | A slow link to Neon aborted an admin status change in local testing | Default 5 s |
| D21 | 16 Dec | Voyage free tier (3 requests a minute without billing): cache query embeddings in memory; keyword ranking takes over when the limit is hit | Claude | Repeated searches in a demo cost no extra calls | Paying for Voyage |
| D22 | 16 Dec | Run the live site without Anthropic API credit. Room Helper explains picks from product data; review summaries hidden until Claude is available; server pauses Claude calls 30 min after a billing/key error | Bhavya | No paid API spend for the evaluation; Voyage search still covers retrieval | Adding about $5 of API credit |
| D23 | 16 Dec | Product photos: Bhavya generates one AI image per product from prompts with exact size, wood and finish (docs/Component/product-image-prompts.md), saved as public/products/<slug>.jpg; drawings stay for products without one; README discloses they are AI-generated | Bhavya | Free stock photos didn't match our sizes and finishes | Stock photos; 3D renders |
| D24 | 16 Dec | Design Your Room: React Three Fiber + drei, furniture modelled from simple shapes at each product's exact cm size and finish colour; first milestone is one living room | Bhavya (3D designer), Claude (approach) | Accurate fit in real units by Friday; no 3D asset licensing | Photoreal 3D scans (not feasible by the deadline) |
| D25 | 16 Dec | Interactive product images: tap to draw measurements over the photo; second AI photo shows doors/drawers open (cross-fade); TV unit doors animate open in the 3D room. Photos converted from PNG (about 2 MB each) to 1200 px JPG (about 150 KB) | Bhavya (ask), Claude (approach) | Engaging but small enough to finish by Friday; fast pages | Full 3D model per product |
| D26 | 16 Dec | (Resolved the same evening: both regenerated and added.) Two generated photos held back: Kaveri coffee table (file was a copy of the sofa photo) and Utsav 6-seater table (shows 4 chairs and a small table). Those keep their drawings until regenerated | Claude | A photo must not contradict the listing | Using them anyway |
| D27 | 16 Dec | 3D product view on product pages for storage pieces: procedural models (no downloaded 3D files) with hinged doors, sliding drawers, animated dimension lines and a camera close-up. The 3D code loads only when the shopper opens the tab | Bhavya (demo priority), Claude (approach) | Shows size and storage better than photos; no extra assets or dependencies; product pages stay fast | Photo-only; buying 3D models |
| D28 | 17 Dec | Live site uses the built-in **simulated payment** (pay or fail buttons); no Stripe key is set on Render. Stripe test mode stays in the code and switches on only with an `sk_test_` key | Bhavya | Brief asks for a fake payment; nothing to set up or leak; the demo can't break on a third-party page | Stripe test checkout on the live site (D05) |
| D29 | 17 Dec | Pincode check in two steps: first, is it a real Indian pincode (6 digits, a real postal region by its first two digits, and India Post lookup when reachable); second, is it on our admin-managed serviceable list. Messages tell the shopper which one failed. Serviceable list grown from 18 to 48 pincodes across 14 cities | Bhavya (asked), Claude (approach) | A valid pincode like 560110 was shown the same message as a typo; brief still needs an admin-managed list | Accept any valid pincode (would break the serviceable-list rule) |
| D30 | 17 Dec | Two animations Bhavya picked: add-to-cart fly-in (photo arcs into the cart, +₹ amount, count pops) and a delivery tracker (truck along a dated 5-stage route to the pincode; full-journey preview right after checkout; mini tracker in order history). Stage dates are estimates from the order date and delivery window; the order status sets how far the truck can be | Bhavya (picked 3 and 5), Claude (approach) | Makes buying and waiting feel tangible; no new libraries (CSS and Web Animations) | Assembly preview, doorway fit check (not picked) |
| D31 | 17 Dec | Finish and fabric preview: 6 wood finishes on every wooden product, 6 fabrics on sofas, armchairs and dining chairs. The 3D model morphs colour over 0.7 s. Photos are not recoloured by code (tinting a photo also tints walls and floor and looks fake); a real photo is used when one exists named <slug>--<finish>.jpg (for example aranya-3-seater-sofa--walnut-stain.jpg), otherwise the view switches to 3D. Clearly marked as a preview: each listing is sold in one finish | Bhavya (asked), Claude (approach) | Honest and convincing; ready for real variant photos without code changes | CSS tint on the photo; selling finish variants (needs schema change) |
| D32 | 17 Dec | Shop assistant chat on every shopper page. Opening a product makes it offer pairings (by category, same finish first) and the care note for that material. Answers come from a 13-note knowledge base (care by material, fabric, delivery, assembly, returns, payment, sizing) retrieved by Voyage embeddings with keyword fallback; product questions query the catalogue (budget, room, category, material); pincodes use the same check as checkout. Claude Haiku words the reply when credit exists; otherwise the retrieved note is shown as is, with its source | Bhavya (asked), Claude (approach) | Useful with no Claude credit; answers only from our own notes, so it cannot invent policies | Free-form LLM chat (needs credit, can make things up) |

## Open questions

| # | Question | Default if no answer |
|---|---|---|
| Q1 | Should Cash on Delivery also be offered (no Stripe step)? | **Closed 17 Dec:** no Cash on Delivery; the live site uses the simulated payment (D28) |
| Q2 | Should a shopper be able to cancel an order before it ships? | Yes, while status is `PLACED` |

## Sign-off

| File | Status | Comment |
|---|---|---|
| Component/design-tokens.md | Approved (15 Dec) | |
| Component/component-inventory.md | Approved (15 Dec) | |
| Wireframes/wireframes.md | Approved (15 Dec) | |
| Sitemap/sitemap.md | Approved (15 Dec) | |
| Architecture/erd.md | Approved (15 Dec) | |
| Architecture/api-routes.md | Approved (15 Dec) | |
| Architecture/analytics-spec.md | Approved (15 Dec) | |
