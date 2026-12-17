# 4. Order lifecycle

Every status an order can have and who can move it. Shopper actions: [backend/src/routes/orders.ts](../../backend/src/routes/orders.ts). Admin actions: [backend/src/routes/admin.ts](../../backend/src/routes/admin.ts).

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: checkout saved
    PENDING_PAYMENT --> PLACED: server confirms payment (stock reduced, cart items removed)
    PENDING_PAYMENT --> CANCELLED: simulated payment failed
    PLACED --> SHIPPED: admin
    PLACED --> CANCELLED: shopper or admin (stock back, payment REFUNDED)
    SHIPPED --> DELIVERED: admin (deliveredAt saved)
    SHIPPED --> CANCELLED: admin only (stock back, payment REFUNDED)
    DELIVERED --> [*]
    CANCELLED --> [*]
```

## Returns (after delivery)

```mermaid
flowchart LR
    D["Order DELIVERED"] --> Q{"Within 30 days of delivery<br/>and no return yet?"}
    Q -->|"no"| X["400 / 409 with a clear message"]
    Q -->|"yes"| R["Shopper requests return<br/>with a reason (REQUESTED)"]
    R --> A{"Admin decides"}
    A -->|"APPROVED"| AP["Stock goes back<br/>payment marked REFUNDED (test mode)"]
    A -->|"REJECTED"| RJ["Optional note to the shopper"]
```

**In plain words**

- PENDING_PAYMENT orders are hidden from "My orders" and from the admin list: they are unfinished attempts.
- The server only allows the moves in the diagram. For example, a shopper cannot cancel once the order has shipped, and an admin cannot move a DELIVERED order back to SHIPPED.
- Whenever an order is cancelled or a return is approved, the stock is added back in the same transaction.
- Shoppers can only see their own orders: asking for someone else's order id returns "Order not found" (404), so it doesn't even reveal that it exists.
