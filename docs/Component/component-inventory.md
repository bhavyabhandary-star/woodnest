# Component inventory

Every reusable piece of UI, built once in `frontend/src/components/`. States in *italics*.

## Basics

| Component | Variants | States | Notes |
|---|---|---|---|
| `Button` | primary (walnut), secondary (outline), ghost, danger; sizes sm/md/lg | *default, hover, focus, disabled, loading (spinner, label kept)* | Full-width option for mobile CTAs |
| `IconButton` | round | *default, active (filled)* | Wishlist heart, qty +/-, menu |
| `Input` | text, email, password (show/hide), number, search | *default, focus, error (message below), disabled* | Label always visible, never placeholder-only |
| `Select` | native select | same as Input | Room, category, sort |
| `Toggle` | switch | *on, off, disabled* | Assembly per cart line |
| `Badge` | room, stock (in / low / out), status (Placed, Paid, Shipped, Delivered, Cancelled, Return requested) | - | Colour from tokens |
| `Price` | normal, large, strikethrough | - | Always `₹` + Indian grouping |
| `Alert` | success, warning, danger, info | *dismissible* | Pincode results, payment result |
| `Toast` | success, error | *auto-hide 4 s* | "Added to cart" |
| `Spinner`, `Skeleton` | - | - | Skeleton cards while products load |
| `EmptyState` | icon + title + action | - | Empty cart, no orders, no search results |
| `Modal` | confirm | *open, closed* | Delete-style confirmations in admin |

## Store

| Component | Shows | States |
|---|---|---|
| `Header` | Logo, search box, Shop by room menu, Wishlist, Cart (count), Account menu | *logged out (Log in / Sign up), shopper, admin (no Admin link: admins are sent to /admin at login)* |
| `Footer` | About, delivery and returns policy, contact | - |
| `ProductCard` | Image, name, room chip, L x W x H cm, material, price, heart | *hover lift, out of stock (greyed, no Add)* |
| `ProductGrid` | Responsive grid of cards | *loading (skeletons), empty* |
| `FilterBar` | Search, room, category, material, min/max price, sort, Clear | *mobile: opens as a sheet* |
| `ProductGallery` | Main image | - |
| `SpecTable` | Length, Width, Height (cm), Material, Finish, Room, Category | - |
| `PincodeChecker` | 6-digit input + Check, then result | *idle, checking, serviceable (green: city + "Delivery by 20 to 25 Dec"), not served (red: clear message, Add to cart still allowed, checkout will block), invalid format* |
| `AssemblyOption` | Checkbox "Add assembly + ₹499 per unit" | *on, off* |
| `QtyStepper` | - n + | *min 1, max stock or 10* |
| `CartLine` | Thumb, name, specs, qty, assembly toggle, line total, Remove | *updating* |
| `OrderSummary` | Items, assembly, total; delivery window when pincode known | - |
| `AddressForm` | Name, phone, address, city, pincode | *field errors, pincode not served* |
| `PaymentPanel` | "Pay ₹X with Stripe (test mode)" + test card hint; or simulated: Pay / Simulate failure | *processing, failed, success* |
| `OrderCard` | Order number, date, status, total, delivery window | - |
| `OrderTimeline` | Placed → Paid → Shipped → Delivered | - |
| `ReturnPolicyNote` | "30-day easy returns" + link | - |

## Extras

| Component | Shows |
|---|---|
| `ShopAssistant` | Floating "Ask WoodNest" chat, product teaser "Goes well with this", "+ Add" buttons and suggestion chips |
| `CollectionBanner`, `CollectionChips` | Theme banner with its drawn motif; theme chips on the shop and product pages |
| `ProductViewer3D` | 3D product view in a room: turn, zoom, open doors and drawers, size lines, close-up, finish and fabric swap |
| `RoomScene` | Design Your Room: true-size pieces to drag, rotate and add to cart |
| `ShowroomStory`, `LoungeChair3D`, `ChairFallback` | Showroom scroll story: sticky 3D stage with five text beats and a progress rail; procedural lounge chair (explodes into parts); SVG line drawing fallback |
| `themed` models | Photo-matched 3D shapes: trunk table, campaign desk, arched bookcase, carved bed, wingback, cane-back chair |

## Admin

| Component | Shows |
|---|---|
| `AdminNav` | Dashboard, Products, Pincodes, Orders, Returns |
| `StatCard` | Number + label (orders today, revenue, pincode checks failed) |
| `DataTable` | Sortable columns, row actions |
| `ProductForm` | All product fields with validation; live preview card |
| `PincodeForm` | Code, city, state, active |
| `OrderStatusSelect` | Change status (Placed → Shipped → Delivered / Cancelled) |
