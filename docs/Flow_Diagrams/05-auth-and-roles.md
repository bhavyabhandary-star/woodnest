# 5. Login and roles

How WoodNest knows who you are and what you may do. Code: [backend/src/lib/auth.ts](../../backend/src/lib/auth.ts), [backend/src/routes/auth.ts](../../backend/src/routes/auth.ts).

## 5a. Sign up / log in

```mermaid
sequenceDiagram
    actor U as Shopper
    participant FE as Next.js
    participant API as Express
    participant DB as Neon DB

    U->>FE: Email + password
    FE->>API: POST /api/auth/register or /login
    API->>DB: Find user / save user with bcrypt-hashed password
    alt Wrong email or password (login)
        API-->>FE: 401 Wrong email or password
    else Email already used (sign-up)
        API-->>FE: 409 Try logging in
    else OK
        API-->>FE: Set-Cookie wn_token (JWT: user id + role)<br/>httpOnly, sameSite lax, 7 days
    end
    FE->>API: GET /api/auth/me (cookie sent automatically)
    API->>DB: Read role from the database (not only from the token)
    API-->>FE: name, email, role
```

## 5b. Guarding every request

```mermaid
flowchart TD
    R["Any /api request"] --> L["loadUser: is there a valid wn_token cookie?"]
    L -->|"no / expired / tampered"| G["Treated as logged out"]
    L -->|"yes"| U["req.user = id + role"]
    G --> W{"Route type"}
    U --> W
    W -->|"public: products, pincodes, room helper"| OK1["Allowed"]
    W -->|"cart, orders, wishlist, posting a review"| RA{"requireAuth"}
    RA -->|"logged out"| E401["401 Please log in"]
    RA -->|"logged in"| OWN["Query always filtered by userId<br/>(only your own cart and orders)"]
    W -->|"/api/admin/*"| RAD{"requireAdmin"}
    RAD -->|"logged out"| E401b["401"]
    RAD -->|"role is USER"| E403["403 Admins only"]
    RAD -->|"role is ADMIN"| OK2["Products, pincodes, orders, returns"]
```

**In plain words**

- The login token sits in an httpOnly cookie, so JavaScript in the page cannot read or steal it.
- The role is checked on the server for every admin call. Hiding admin buttons in the UI is only for looks; the 403 from the server is the real protection.
- The cart and order queries always include the logged-in user's id, so one shopper can never load another shopper's data.
- After login the browser reads the role from the login reply: an admin is sent to `/admin` (or the admin page they were sent from), and a shopper goes back to the page they came from (`?next=`). The shop's menu has no Admin link ([frontend/src/components/AuthForm.tsx](../../frontend/src/components/AuthForm.tsx)).
- Logging out clears the cookie (`POST /api/auth/logout`).
