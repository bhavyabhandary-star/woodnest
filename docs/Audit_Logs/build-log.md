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
