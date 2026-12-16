# Build log

Dated record of what was done, by whom, and how it was checked. Decisions themselves are in [Decision log](../Decisions/decision-log.md).

| When (IST) | What | Who | Evidence |
|---|---|---|---|
| 15 Dec, 21:45 | Created repo folder `WoodNest/woodnest`, `git init`, committed PLAN.md and CLAUDE.md first | Claude Code, asked by me | Commit "Add build plan and Claude rules" |
| 15 Dec, 21:50 | Phase 0 design pack written: tokens, components, wireframes, site map, ERD, API routes, analytics spec, decision log | Claude Code | Commit "Phase 0: design pack" |
| 15 Dec, 21:51 | Design pack approved | Me | Sign-off table in the decision log |
| 15 Dec, 21:53 | Public GitHub repo `woodnest` created and first two commits pushed | Claude Code, using my signed-in GitHub CLI | github.com/bhavyabhandary-star/woodnest |
| 15 Dec, 21:58 | Docs reorganised into PRD, Architecture, Component, Wireframes, Decisions, Audit_Logs | Claude Code, asked by me | This folder |
| 15 Dec | Backend written: schema + first migration, auth, catalogue, pincodes, cart, checkout (Stripe test + simulated), orders, admin. Type-check passes | Claude Code | `npx tsc --noEmit` clean |
| 15 Dec | Seed script: 24 products (6 per room), 18 pincodes, admin + shopper logins from .env | Claude Code | `backend/prisma/seed.ts` |
| 15 Dec, 22:00 | Site map moved to its own Sitemap folder; root .gitignore expanded (secrets, builds, logs, editors) | Claude Code, asked by me | This commit |
| 15 Dec, 22:20 | Frontend built: home, catalogue + filters, room pages, product page with pincode check, login/sign-up, cart with assembly, checkout (Stripe test / simulated), orders, admin dashboard/products/pincodes/orders. `next build` passes | Claude Code | Commit "Frontend: ..." |
| 15 Dec, 22:25 | CLAUDE.md payment rule updated to Stripe test mode + simulated fallback (D05). Render blueprint and README added. Staged changes scanned for keys before each commit | Claude Code | Commits 4aa03d4, 08e64fd |
| 16 Dec, 11:40 | Neon: migration applied, seed loaded (24 products, 6 per room; 18 pincodes; admin + shopper logins). End-to-end test through the local store passed 26 checks (sign-up, wrong password, search, filters, pincode ok/blocked, logged-out cart 401, empty-cart checkout blocked, assembly 2 x 499 = 998, unserved pincode checkout blocked, simulated payment, delivery window +5/+10 days saved, cart emptied, shopper blocked from admin 403, other user order 404, admin add/edit product, admin ship, cancel after shipping blocked, /cart redirects to login). Test rows removed afterwards | Claude Code | Test script output in session log |
| 16 Dec, 12:05 | Deployed: backend on Render (woodnest-api.onrender.com, Blueprint, set up by me with my keys), frontend on Vercel (woodnest-black.vercel.app, imported by me). Same 26-check test passed on the live URL; test rows removed. README updated with live URLs and test table | Me + Claude Code | README |
| 16 Dec, 12:40 | Extras backend: schema migration (wishlist, reviews, review summary, returns, pgvector), Room Helper (retrieval + Claude), review summaries (Claude), wishlist, returns, embed script; sample reviews seeded. Asked Bhavya for AI keys | Claude Code | Commit 157ab96 |
| 16 Dec, 16:10 | Extras frontend: heart + /wishlist, reviews and "Customers say" box, return request + /admin/returns, Use my location at checkout, /room-helper page. Build passes. Pushed; Render and Vercel redeployed. 21 extra checks passed on the live site (see README tests 13 to 18); test accounts removed | Claude Code | Commit 157ab96, README |
| 16 Dec, 16:45 | Voyage key added by Bhavya; 24 products embedded; live Room Helper verified using semantic search | Me + Claude Code | Health shows embeddings: true |
| 16 Dec, 17:10 | Anthropic key added but the API account has no credit; Bhavya chose not to add any. Fallback polished: explanations from product data, clear labels, Claude paused after billing errors. Product image prompts written; site reads public/products/<slug>.jpg | Me + Claude Code | Commits after 60ea9b6 |
| 16 Dec, 19:10 | Bhavya installed three, @react-three/fiber, @react-three/drei on their PC. Design Your Room built and checked in the browser: starter room renders, drag moves the sofa, adding the L-sofa shows the overlap warning, rotate works, new pieces land in a free spot, "See it in a 3D room" link on living-room products, no console errors | Me + Claude Code | Commit "Add Design Your Room" |
