# Data model (ERD)

PostgreSQL on Neon, managed with Prisma. Money in whole rupees (Int), sizes in cm (Int).
Phase 1 tables are needed for FR01 to FR08; later tables are added in their own migration when that feature starts.

```mermaid
erDiagram
  User ||--o{ CartItem : "has in cart"
  User ||--o{ Order : places
  Product ||--o{ CartItem : "is in"
  Product ||--o{ OrderItem : "is sold as"
  Order ||--|{ OrderItem : contains
  User ||--o{ WishlistItem : saves
  Product ||--o{ WishlistItem : "is saved in"
  User ||--o{ Review : writes
  Product ||--o{ Review : receives
  Product ||--o| ReviewSummary : "has AI summary"
  Order ||--o| ReturnRequest : "may have"
  User ||--o{ Event : "may trigger"

  User {
    string id PK
    string name
    string email UK
    string passwordHash
    enum role "USER | ADMIN"
    datetime createdAt
  }
  Product {
    string id PK
    string slug UK
    string name
    string description
    enum room "LIVING | BEDROOM | DINING | STUDY"
    string category
    int lengthCm
    int widthCm
    int heightCm
    string material
    string finish
    int price
    int stock
    string imageUrl "optional"
    bool isActive
    vector embedding "Phase 3, pgvector"
  }
  Pincode {
    string id PK
    string code UK "6 digits"
    string city
    string state
    bool active
  }
  CartItem {
    string id PK
    string userId FK
    string productId FK
    int quantity
    bool assembly
  }
  Order {
    string id PK
    string orderNumber UK "WN-YYYYMMDD-XXXXXX"
    string userId FK
    enum status "PENDING_PAYMENT | PLACED | SHIPPED | DELIVERED | CANCELLED"
    enum paymentStatus "PENDING | PAID | FAILED | REFUNDED"
    string paymentProvider "STRIPE | SIMULATED"
    string paymentRef "Stripe session id or SIM-..."
    string fullName
    string phone
    string addressLine
    string city
    string pincode
    int subtotal
    int assemblyFee
    int total
    datetime expectedDeliveryFrom "order date + 5"
    datetime expectedDeliveryTo "order date + 10"
    datetime paidAt
    datetime deliveredAt
    datetime createdAt
  }
  OrderItem {
    string id PK
    string orderId FK
    string productId FK
    string productName "snapshot"
    int unitPrice "snapshot"
    int quantity
    bool assembly
    int assemblyFee "499 x qty or 0"
    int lineTotal
  }
  WishlistItem {
    string id PK
    string userId FK
    string productId FK
  }
  Review {
    string id PK
    string userId FK
    string productId FK
    int rating "1-5"
    string text
  }
  ReviewSummary {
    string productId PK
    string summary "AI, 2-3 sentences"
    json tags "3-4 tags"
    int reviewCount "count it was built from"
  }
  ReturnRequest {
    string id PK
    string orderId FK
    string reason
    enum status "REQUESTED | APPROVED | REJECTED"
  }
  Event {
    string id PK
    string name
    string userId "optional"
    json props
    datetime createdAt
  }
```

## Why it is shaped like this

- **Pincode** stands alone: an order stores the pincode text it was delivered to, so turning a pincode off later does not change old orders.
- **OrderItem copies the name and price** at the time of purchase, so editing a product price later does not rewrite order history.
- **CartItem is unique per (user, product)**: adding the same product again raises the quantity instead of adding a second row.
- **No separate Cart table** (the PRD suggests one): a cart is simply "all CartItems for this user", one table less to explain, same behaviour.
- **Role lives on User** and is read from the database on every admin request.

| Phase | Tables |
|---|---|
| 1 | User, Product, Pincode, CartItem, Order, OrderItem |
| 3 | WishlistItem, Review, ReviewSummary, Product.embedding |
| 4 | ReturnRequest |
| 5 | Event |
