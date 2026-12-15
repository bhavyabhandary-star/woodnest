# Analytics spec

Goal: answer three questions in the demo with real numbers.
1. Where do shoppers drop off between looking and buying?
2. Which pincodes do people ask for that we don't serve? (tells the admin where to expand)
3. Does assembly sell?

Recorded in our own `Event` table (decision D13). No personal data in `props`: no names, emails, phones or addresses.

| Event | Fired when | Props | Where recorded |
|---|---|---|---|
| `product_view` | Product page opens | `productId`, `room` | Browser → `/api/events` |
| `search` | Search or filter applied | `q`, `room`, `category`, `resultCount` | Browser |
| `pincode_check` | Pincode checked | `code`, `serviceable` | Server, in the check route |
| `add_to_cart` | Item added | `productId`, `quantity`, `assembly` | Server, cart route |
| `assembly_toggle` | Assembly switched in cart | `productId`, `on` | Server |
| `checkout_start` | Checkout page opens with a cart | `itemCount`, `total` | Browser |
| `checkout_blocked` | Server blocks checkout | `reason` (`PINCODE_NOT_SERVICEABLE`, `EMPTY_CART`, `OUT_OF_STOCK`) | Server |
| `payment_result` | Payment confirmed or failed | `provider`, `success` | Server |
| `order_placed` | Order becomes PLACED | `orderId`, `total`, `assemblyLines` | Server |
| `room_helper_query` | Room Helper used | `room`, `budget`, `resultCount`, `aiUsed` | Server (Phase 3) |
| `admin_product_saved` | Admin adds/edits product | `productId`, `isNew` | Server |

## Admin "Store stats" card

| Number | From |
|---|---|
| Orders and revenue today / last 7 days | Order table |
| Funnel: product views → add to cart → checkout start → order placed (7 days) | Event counts |
| Top 5 unserved pincodes asked for | `pincode_check` where `serviceable = false` |
| Share of order lines with assembly | OrderItem |

Server events are written without waiting (a failed analytics write never blocks a purchase).
