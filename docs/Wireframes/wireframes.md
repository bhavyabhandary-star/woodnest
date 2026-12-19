# Wireframes

Low-fidelity layouts (desktop; mobile stacks the columns top to bottom).

## Home / catalogue `/products`

```
+------------------------------------------------------------------------+
| WoodNest   [ Search sofas, beds, teak...    ]  Rooms v  ♡  Cart(2)  Me |
+------------------------------------------------------------------------+
| Furniture that fits your room.      [Living] [Bedroom] [Dining] [Study]|
| Delivered in 5-10 days. Assembly ₹499.                                 |
+-------------------+----------------------------------------------------+
| FILTERS           | 24 products                      Sort: Newest v    |
| Room      [All v] | +--------+ +--------+ +--------+ +--------+        |
| Category  [All v] | | image  | | image  | | image  | | image  |        |
| Material  [All v] | |Name  ♡ | |Name  ♡ | |Name  ♡ | |Name  ♡ |        |
| Price ₹[min]-[max]| |180x90x | |...     | |...     | |...     |        |
| [Clear filters]   | |Teak    | |        | |        | |        |        |
|                   | |₹42,999 | |        | |        | |        |        |
|                   | +--------+ +--------+ +--------+ +--------+        |
+-------------------+----------------------------------------------------+
```
No results: EmptyState "No furniture matches 'xyz'. Clear filters".

## Product `/products/[slug]`

```
+-----------------------------+------------------------------------------+
|                             | LIVING · Sofa                            |
|          image              | Aranya 3-Seater Sofa                     |
|                             | ₹42,999                    In stock (12) |
|                             |------------------------------------------|
|                             | Check delivery                           |
|                             | [ 560001 ] [Check]                       |
|                             | ✓ Delivers to Bengaluru by 20-25 Dec     |
|                             |   (or) ✗ Sorry, we don't deliver to ...  |
|                             |------------------------------------------|
|                             | [ ] Add assembly  +₹499 per unit         |
|                             | Qty [- 1 +]   [ Add to cart ]  ♡         |
+-----------------------------+------------------------------------------+
| Specifications                         | Description                   |
| Length 210 cm | Width 90 cm | Height 85 | ...                          |
| Material Sheesham | Finish Honey matte  | 30-day easy returns          |
+------------------------------------------------------------------------+
| More for the living room:  [card] [card] [card] [card]                 |
+------------------------------------------------------------------------+
```

## Cart `/cart` (login required)

```
+---------------------------------------------------+----------------------+
| Your cart (3 items)                               | Order summary        |
| [img] Aranya Sofa  210x90x85 cm  Sheesham         | Items      ₹57,998   |
|       Qty [- 2 +]  [x] Assembly (+₹998)  ₹86,996  | Assembly    ₹1,497   |
|       Remove                                      | -------------------- |
| [img] Kosha Desk ...  [ ] Assembly        ₹14,999 | Total      ₹59,495   |
|                                                   | [ Checkout ]         |
+---------------------------------------------------+----------------------+
```
Empty: "Your cart is empty. Browse furniture".

## Checkout `/checkout` (login required)

```
Step 1 Address                          | Order summary (same as cart)
Name [        ] Phone [          ]      | Delivery 20-25 Dec (after pincode)
Address [                          ]    |
City [        ]  Pincode [ 560001 ]     |
✗ We don't deliver to 999999 (blocks)   |
[ Continue to payment ]                 |
----------------------------------------
Step 2 Payment
Stripe test mode: [ Pay ₹59,495 ]  -> Stripe Checkout page
  Test card 4242 4242 4242 4242, any future date, any CVC
(Fallback, no Stripe keys) [ Pay (simulated) ]  [ Simulate failure ]
```

## Order placed `/orders/[id]?placed=1`

```
✓ Order WN-20261215-8F3A21 placed. Payment ref cs_test_... (test mode)
Expected delivery: 20 Dec - 25 Dec 2026
Items, assembly, total, address.   [ View all orders ]  [ Keep shopping ]
```

## Account: orders `/orders`

```
My orders
+------------------------------------------------------------------+
| WN-20261215-8F3A21   15 Dec   Paid   ₹59,495   Delivery 20-25 Dec |
| 3 items                                         [ View details ]  |
+------------------------------------------------------------------+
```
Order detail adds the OrderTimeline, items, address, and (if delivered, within 30 days) **Request return**.

## Auth `/login`, `/register`

```
      WoodNest
  Log in to your account
  Email    [            ]
  Password [            ] (show)
  [ Log in ]
  ✗ Wrong email or password.
  New here? Create an account
```

## Admin `/admin` (admin only)

```
+--------------+---------------------------------------------------------+
| Dashboard    | Orders today 4 | Revenue ₹1.2L | Failed pincode checks 9  |
| Products     |---------------------------------------------------------|
| Pincodes     | Products                              [ + Add product ] |
| Orders       | Name          Room     Price    Stock  Active  [Edit]    |
| Returns      | Aranya Sofa   Living   42,999   12     ✓       [Edit]    |
+--------------+---------------------------------------------------------+
```
Product form: name, slug (auto), room, category, L/W/H cm, material, finish, price, stock, image URL, description, active; preview card on the right.
Reached by logging in at /login with an admin account: admins are sent here straight after login (no Admin link in the shop menu).
Pincodes: table with code, city, state, Active toggle, and an Add row.
Orders: all orders, filter by status, change status.
