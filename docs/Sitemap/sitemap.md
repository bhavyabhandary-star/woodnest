# Site map

Access: **Public** anyone, **Shopper** logged in, **Admin** logged in with role ADMIN.
A logged-out visitor opening a Shopper page is sent to `/login?next=<page>`. A shopper opening `/admin` gets "Admins only" (checked on the server too). An admin is sent to `/admin` right after logging in; the shop menu has no Admin link.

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
  Home --> Design["/design-room Design Your Room (3D)"]
  Home --> Showroom["/showroom Showroom scroll story"] --> Product
  Home --> Collections["/collections Themed collections"] --> Collection["/collections/[key]"]
  Collection --> Product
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
| `/design-room` | Public, add to cart needs login | 4 |
| `/collections`, `/collections/[key]` | Public | 5 |
| `/showroom` | Public | 6 |

The "Ask WoodNest" shop assistant is a floating button on every shopper page, not a page of its own (hidden on `/admin`).
