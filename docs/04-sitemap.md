# Site map

Access: **Public** anyone, **Shopper** logged in, **Admin** logged in with role ADMIN.
A logged-out visitor opening a Shopper page is sent to `/login?next=<page>`. A shopper opening `/admin` gets "Admins only" (checked on the server too).

```mermaid
flowchart TD
  Home["/ Home"] --> Catalogue["/products Catalogue + search + filters"]
  Home --> Rooms["/rooms/[room] Shop by room"]
  Rooms --> Product
  Catalogue --> Product["/products/[slug] Product + pincode check"]
  Product --> Cart["/cart Cart"]
  Cart --> Checkout["/checkout Address + payment"]
  Checkout --> Stripe["Stripe Checkout (test mode)"]
  Stripe --> Placed["/orders/[id]?placed=1 Confirmation"]
  Checkout -->|simulated fallback| Placed
  Placed --> Orders["/orders Order history"]
  Orders --> OrderDetail["/orders/[id] Order detail + return"]
  Home --> Login["/login"] & Register["/register"]
  Home --> Wishlist["/wishlist"]
  Home --> Helper["/room-helper AI Room Helper"]
  Admin["/admin Dashboard"] --> AProducts["/admin/products"] --> AProductForm["/admin/products/new, /admin/products/[id]"]
  Admin --> APincodes["/admin/pincodes"]
  Admin --> AOrders["/admin/orders"]
  Admin --> AReturns["/admin/returns"]
```

| Path | Access | Phase |
|---|---|---|
| `/` | Public | 1 |
| `/products`, `/products/[slug]` | Public | 1 |
| `/login`, `/register` | Public | 1 |
| `/cart`, `/checkout` | Shopper | 1 |
| `/orders`, `/orders/[id]` | Shopper (own orders only) | 1 |
| `/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/[id]` | Admin | 1 |
| `/admin/pincodes`, `/admin/orders` | Admin | 1 |
| `/rooms/[room]` | Public | 3 |
| `/room-helper` | Public (results), add to cart needs login | 3 |
| `/wishlist` | Shopper | 3 |
| `/admin/returns` | Admin | 4 |
