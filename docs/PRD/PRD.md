# WoodNest PRD

Version 1.1, 15 Dec 2026. Source: my PRD (WoodNest_PRD.docx, v1.0) plus the decisions in [Decision log](../Decisions/decision-log.md).

## 1. Product

WoodNest is an online furniture store. Furniture is big, so WoodNest only delivers to some pincodes and takes 5 to 10 days.
Shoppers check delivery for their pincode, pick furniture, add assembly and buy with a test-mode payment. Admins manage products, serviceable pincodes and orders.

## 2. Problem

Shoppers need exact sizes, materials, delivery eligibility and delivery timing before they buy something large. The store needs a simple admin workflow to keep products and delivery coverage up to date.

## 3. Users

| User | Can do |
|---|---|
| Visitor | Browse, search, filter, view products, check a pincode |
| Shopper (role USER) | Everything a visitor can, plus cart, checkout, order history, cancel before shipping, request a return |
| Admin (role ADMIN) | Add and edit products, manage pincodes, see all orders and move them through shipping, approve returns |

## 4. Requirements

### Mandatory (brief)

| ID | Requirement | Acceptance |
|---|---|---|
| FR01 | Sign up and log in | New shopper can register; wrong password is rejected |
| FR02 | Product list from the database | Products load from PostgreSQL, not hard-coded |
| FR03 | Search and filter | By name, room, category, material and price |
| FR04 | Product page | Shows L x W x H in cm, material, finish, price, stock |
| FR05 | Cart saved per user | Cart is in the database and survives logout and login |
| FR06 | Checkout with fake payment | Stripe test mode (or simulated fallback); order saved |
| FR07 | Order history | Shopper sees only their own orders and details |
| FR08 | Admin add and edit products | New product appears in the store |

### WoodNest rules (brief)

| ID | Rule | Acceptance |
|---|---|---|
| WR1 | Size, material, finish on every product | Shown on cards and product page |
| WR2 | Pincode check on product page | Served pincode shows city and delivery dates; unserved shows a clear message |
| WR3 | Unserved pincode blocks the order | Blocked by the server at checkout, not only in the UI |
| WR4 | Expected delivery 5 to 10 days from the order | Saved on the order as a from/to window |
| WR5 | Assembly Rs 499 per item | Adds 499 x quantity for each line where it is selected |
| WR6 | Seed data | 20+ products across living, bedroom, dining, study; 15+ pincodes |

### Extensions (in build order)

| ID | Extension | Done when |
|---|---|---|
| FR09 | Roles and private pages | Admin pages and actions need ADMIN on the server; cart, checkout, orders need login; another user's order id gives 404 |
| FR10 | Shop by room | A page per room with material and price filters |
| FR11 | 30-day returns | Delivered orders show "Request return" for 30 days; admin approves or rejects |
| FR12 | AI Room Helper (RAG) | Room type, size, style, budget → 3 to 4 real products that fit, with server-computed total |
| FR13 | Reviews, ratings, AI summary | 1 to 5 stars + text; at 3+ reviews an AI "Customers say" summary with tags, labelled as AI |
| FR14 | Wishlist | Heart saves a product; wishlist page; move to cart in one click |
| FR15 | Use my location | Fills city and pincode from the browser location |

## 5. Business rules

- Prices and totals are always computed on the server from the database.
- Money is whole rupees (INR).
- Payment is test mode only: Stripe `sk_test_` keys, or the simulated provider. Live keys are refused by the code.
- An order counts as paid only after the server confirms it with Stripe.
- Stock goes down when an order is paid and back up when it is cancelled.
- A shopper can only see and change their own cart and orders.

## 6. Out of scope

Real payments, real delivery partner integration, coupons, multiple addresses per user, product image uploads (admins paste an image URL; otherwise a drawn illustration is shown).

## 7. Success measures

All items in sections A, B and C of the evaluation checklist pass on the live URL in a private window.
