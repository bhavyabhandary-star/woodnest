# 1. System request flow

How one request travels from the shopper's browser to the database and back.

```mermaid
flowchart LR
    B["Browser<br/>(shopper or admin)"] -->|"fetch /api/..."| V["Next.js on Vercel<br/>pages + rewrite /api/*"]
    V -->|"forwards to BACKEND_URL/api/..."| E["Express on Render"]
    subgraph E2["Express: every request"]
        direction TB
        M1["cors + json body (100 kb max)"] --> M2["cookieParser"] --> M3["loadUser<br/>reads wn_token cookie"]
        M3 --> R{"Which route?"}
        R -->|"/api/products, /pincodes,<br/>/room-helper"| P["Public route"]
        R -->|"/api/cart, /orders,<br/>/wishlist"| A["requireAuth<br/>401 if logged out"]
        R -->|"/api/admin/*"| AD["requireAdmin<br/>401 / 403"]
    end
    E --> E2
    P --> DB[("PostgreSQL on Neon<br/>via Prisma")]
    A --> DB
    AD --> DB
    P -. "Room Helper / reviews" .-> AI["Claude API +<br/>Voyage embeddings"]
    DB --> J["JSON reply"]
    J --> V --> B
```

**In plain words**

- The browser never talks to Render directly. It always calls `/api/...` on the Vercel site, and Next.js forwards it ([frontend/next.config.ts](../../frontend/next.config.ts)). Because the browser only sees one website, the login cookie is "first-party" and works even in a private window.
- On the server, `loadUser` reads the login cookie on every request but never blocks. The guards `requireAuth` and `requireAdmin` do the blocking ([backend/src/lib/auth.ts](../../backend/src/lib/auth.ts)). Route order is in [backend/src/index.ts](../../backend/src/index.ts).
- All prices and totals are read from the database by the server. AI services are only called by the server, and their keys live only in Render's environment variables.
