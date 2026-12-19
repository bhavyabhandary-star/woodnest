# WoodNest test cases

Auto tests live in [tests/](tests/) and run with `npm run eval` (see [README.md](README.md)). Each test name in the code starts with the ID below. Manual cases are clicked through on the live site before the demo.

## Automated (71)

| ID | Area | Test | Type |
|---|---|---|---|
| TC-SYS-01 | System | API health check responds | API |
| TC-AUTH-01 | FR01 Auth | register rejects a short password | API |
| TC-AUTH-02 | FR01 Auth | register rejects a bad email | API |
| TC-AUTH-03 | FR01 Auth | register creates a shopper and logs them in | API |
| TC-AUTH-04 | FR01 Auth | duplicate email is refused | API |
| TC-AUTH-05 | FR01 Auth | wrong password is refused | API |
| TC-AUTH-06 | FR01 Auth | /me shows the logged-in shopper; guests get null | API |
| TC-AUTH-07 | FR01 Auth | login and logout work | API |
| TC-CAT-01 | FR02 Catalogue | catalogue loads at least 20 products from the database | API |
| TC-CAT-02 | FR02 Catalogue | products cover all four rooms | API |
| TC-CAT-03 | FR02 Catalogue | every product has L x W x H in cm, material, finish and a price | API |
| TC-SRCH-01 | FR03 Search/filter | search by name | API |
| TC-SRCH-02 | FR03 Search/filter | filter by room returns only that room | API |
| TC-SRCH-03 | FR03 Search/filter | filter by category | API |
| TC-SRCH-04 | FR03 Search/filter | filter by price range and sort by price | API |
| TC-SRCH-05 | FR03 Search/filter | search with no match returns an empty list, not an error | API |
| TC-SRCH-06 | FR03 Search/filter | filter dropdown values come from the data | API |
| TC-SRCH-07 | FR03 Search/filter | multi-word search matches each word ("study table" finds study desks) | API |
| TC-SRCH-08 | FR03 Search/filter | "table" matches word starts only, not "adjustable" | API |
| TC-PDP-01 | FR04 Product details | product details include size, material, finish and price | API |
| TC-PDP-02 | FR04 Product details | unknown product gives 404 | API |
| TC-PIN-01 | Pincode and delivery | serviceable pincode shows city and a 5 to 10 day window | API |
| TC-PIN-02 | Pincode and delivery | invalid pincode is called invalid | API |
| TC-PIN-03 | Pincode and delivery | real but unserved pincode says we don't deliver there yet | API |
| TC-PIN-04 | Pincode and delivery | non-numeric input is rejected | API |
| TC-CART-01 | FR05 Cart | guests cannot use the cart | API |
| TC-CART-02 | FR05 Cart | add to cart with assembly adds ₹499 per unit | API |
| TC-CART-03 | FR05 Cart | cart is saved in the database (a fresh login sees it) | API |
| TC-CART-04 | FR05 Cart | change quantity and remove assembly | API |
| TC-CART-05 | FR05 Cart | quantity above the limit is refused | API |
| TC-CART-06 | FR05 Cart | another shopper cannot change this cart row | API |
| TC-CHK-01 | FR06 Checkout | checkout to an unserved pincode is blocked by the server | API |
| TC-CHK-02 | FR06 Checkout | bad phone number is refused | API |
| TC-CHK-03 | FR06 Checkout | failed payment cancels the order and keeps the cart | API |
| TC-CHK-04 | FR06 Checkout | successful payment places the order, empties the cart and reduces stock | API |
| TC-CHK-05 | FR06 Checkout | empty cart cannot check out | API |
| TC-ORD-01 | FR07 Orders | shopper sees their own orders (failed attempts hidden) | API |
| TC-ORD-02 | FR07 Orders | another shopper cannot see this order | API |
| TC-ORD-03 | FR07 Orders | shopper can cancel before shipping, and stock goes back | API |
| TC-ADM-01 | FR08 Admin | shoppers and guests are kept out of admin | API |
| TC-ADM-02 | FR08 Admin | admin logs in and sees the dashboard | API |
| TC-ADM-03 | FR08 Admin | admin adds a product and it appears in the catalogue | API |
| TC-ADM-04 | FR08 Admin | admin edits the product (price and stock) | API |
| TC-ADM-05 | FR08 Admin | admin hides the product and shoppers no longer see it | API |
| TC-ADM-06 | FR08 Admin | admin product form validates input | API |
| TC-ADM-07 | FR08 Admin | at least 15 serviceable pincodes are active | API |
| TC-ADM-08 | FR08 Admin | order lifecycle: ship, deliver, shopper returns, admin approves | API |
| TC-WISH-01 | Wishlist | wishlist add, list and remove | API |
| TC-REV-01 | Reviews | product reviews load | API |
| TC-RAG-01 | Room Helper (RAG) | Room Helper picks fit the budget and the room | API |
| TC-RAG-02 | Room Helper (RAG) | Room Helper rejects a room that is too small | API |
| TC-AST-01 | Shop assistant | assistant: opening a product gives pairings and care tips | API |
| TC-AST-02 | Shop assistant | assistant answers care questions from the knowledge base | API |
| TC-AST-03 | Shop assistant | assistant checks pincodes and finds products by budget | API |
| TC-COL-01 | Collections | five themed collections, every product in at least one | API |
| TC-WEB-01 | Pages | / loads | Page |
| TC-WEB-02 | Pages | /products loads | Page |
| TC-WEB-03 | Pages | /rooms/living loads | Page |
| TC-WEB-04 | Pages | /products/aranya-3-seater-sofa loads | Page |
| TC-WEB-05 | Pages | /collections loads | Page |
| TC-WEB-06 | Pages | /collections/chess loads | Page |
| TC-WEB-07 | Pages | /room-helper loads | Page |
| TC-WEB-08 | Pages | /design-room loads | Page |
| TC-WEB-09 | Pages | /login loads | Page |
| TC-WEB-10 | Pages | /register loads | Page |
| TC-WEB-11 | Pages | /cart loads | Page |
| TC-WEB-12 | Pages | /admin loads | Page |
| TC-WEB-13 | Pages | /products/kala-paint-drawer-chest.jpg loads | Page |
| TC-WEB-14 | Pages | unknown page shows the 404 page | Page |
| TC-WEB-15 | Pages | the site proxies /api to the backend | Page |
| TC-WEB-16 | Pages | /showroom loads | Page |

## Manual UI cases (before the demo)

| ID | Steps | Expected |
|---|---|---|
| TC-UI-01 | Open any product, tap **3D view**, drag and scroll | Model turns and zooms, shown in a room with floor and wall |
| TC-UI-02 | On a wardrobe or chest in 3D, tap **Replay** / open | Doors swing and drawers slide out |
| TC-UI-03 | Turn on measurements in 3D | L, W and H lines with cm labels match the listed size |
| TC-UI-04 | Tap Teak, Walnut, then a fabric colour (try Maharani Velvet Sofa) | Model colour changes live; velvet sofa starts emerald |
| TC-UI-05 | Design Your Room: set 450 × 380, add sofa, Yatra trunk, Wazir wingback; drag and rotate | Pieces appear at true size, move and turn, floor-cover % updates |
| TC-UI-06 | Add to cart from a product page | Product flies to the cart icon; count goes up |
| TC-UI-07 | Open the site at phone width (375 px) | Menu collapses, pages readable, no sideways scroll |
| TC-UI-08 | Room Helper: Living, 400 × 350, "warm wooden minimal", ₹80,000 | Picks with reasons, total under budget, each fits the room |
| TC-UI-09 | Ask WoodNest: "how do I care for teak?", "do you deliver to 560110?", "sofas under 45k" | Care note, Bengaluru with dates, sofas under ₹45,000 |
| TC-UI-10 | Full purchase: log in as demo shopper, add with assembly, checkout to 560110, pay (simulated) | Order WN-… placed, ₹499 per assembled unit, delivery 5–10 days, shows in My orders |
| TC-UI-11 | Admin: log in, add a product, edit its price, hide it | Changes appear in and disappear from the shop |
| TC-UI-12 | Admin: add a pincode, turn one off | Checking that pincode follows the change |
| TC-UI-13 | Showroom: open /showroom and scroll to the end (also at 360 px wide and with reduced motion on) | Chair turns to its side profile (78 × 80 × 88 cm), comes apart into frame, seat, back and pillow, reassembles, and ends centred above "View the chair · ₹15,499"; the chair leans toward the pointer; on a phone the text sits below the chair; with reduced motion it snaps between poses without floating |
| TC-UI-14 | Open home, Shop all, a product, Collections, cart, Room Helper, Design Your Room and every admin page, on desktop and at 375 px | Home opens on a full-width sofa photo with the heading, pincode check and two buttons, then four photo room tiles, a promise strip and New in; every page uses the chocolate and gold theme (chocolate background, gold gradient buttons with dark text, serif headings, gold hairline under the header); text is readable everywhere; pages rise in, home sections fade up on scroll, the Showroom chair follows the scroll; no console errors; no sideways scroll at 375 px |
| TC-UI-15 | Admin: log in at /login (also from a product page, so the URL has `?next=/products/...`) | Lands on /admin (the admin dashboard) both times, not the shop |
| TC-UI-16 | Shopper: log in from a product page, open the account menu, then type /admin in the address bar | Returns to that product page; menu shows My orders, Wishlist, Log out and no Admin entry; /admin shows "Admins only" |
