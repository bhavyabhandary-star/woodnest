# 3. Checkout and payment

What happens when the shopper presses "Place order". Code: [backend/src/routes/orders.ts](../../backend/src/routes/orders.ts) and [backend/src/lib/payments.ts](../../backend/src/lib/payments.ts).

## 3a. Server checks at checkout

```mermaid
flowchart TD
    S["POST /api/orders/checkout<br/>(logged in only)"] --> F{"Form valid?<br/>name, 10-digit phone, address, city"}
    F -->|"no"| E0["400 with the field message"]
    F -->|"yes"| P1{"Pincode is 6 digits?"}
    P1 -->|"no"| E1["400 Enter a valid 6-digit pincode"]
    P1 -->|"yes"| P2{"Pincode in the list<br/>and active?"}
    P2 -->|"no"| E2["400 PINCODE_NOT_SERVICEABLE<br/>Sorry, we don't deliver to ... yet"]
    P2 -->|"yes"| C1{"Cart empty?"}
    C1 -->|"yes"| E3["400 Your cart is empty"]
    C1 -->|"no"| C2{"Every item active<br/>and enough stock?"}
    C2 -->|"no"| E4["400 OUT_OF_STOCK"]
    C2 -->|"yes"| T["Totals from the database:<br/>subtotal = price x qty<br/>assembly = 499 x qty (ticked items)<br/>total = subtotal + assembly"]
    T --> D["Delivery window = today + 5 to + 10 days"]
    D --> O["Save order: status PENDING_PAYMENT<br/>items keep the price at this moment"]
    O --> W{"STRIPE_SECRET_KEY starts with sk_test_?"}
    W -->|"yes"| ST["Create Stripe Checkout session<br/>reply with redirectUrl"]
    W -->|"no"| SI["Reply: provider SIMULATED<br/>show the simulated payment screen"]
```

## 3b. Payment confirmation

```mermaid
sequenceDiagram
    actor U as Shopper
    participant FE as Next.js (Vercel)
    participant API as Express (Render)
    participant DB as Neon DB
    participant S as Stripe (test mode)

    U->>FE: Place order
    FE->>API: POST /api/orders/checkout
    API->>DB: Save order (PENDING_PAYMENT)
    alt Stripe test key set
        API->>S: Create Checkout session (amounts from the saved order)
        API-->>FE: redirectUrl
        FE->>S: Shopper pays with a test card
        S-->>FE: Back to /orders/:id?placed=1
        FE->>API: POST /api/orders/:id/confirm
        API->>S: Was this session paid, and for this order?
        S-->>API: payment_status = paid
    else No Stripe key (simulated)
        API-->>FE: provider SIMULATED
        U->>FE: Choose "Pay" or "Fail"
        FE->>API: POST /api/orders/:id/simulate
        API->>DB: Re-check stock
    end
    API->>DB: One transaction: mark PAID + PLACED, reduce stock, remove items from cart
    API-->>FE: Order with expected delivery dates
    FE-->>U: Order placed page
```

**In plain words**

- The browser sends only the address and pincode, never a price. The server reads prices from the database and does the maths in `priceCart` ([backend/src/lib/rules.ts](../../backend/src/lib/rules.ts)).
- The order is saved first as "waiting for payment". It only becomes paid after the server itself asks Stripe, so a shopper cannot fake a paid order by opening the success URL.
- Only `sk_test_` keys are accepted; with no key, the simulated payment is used. No card data is ever stored by WoodNest.
- "Mark paid" runs in one database transaction and is safe to run twice: the second time changes nothing.
- A simulated failure marks the order FAILED / CANCELLED and leaves the cart as it was.
