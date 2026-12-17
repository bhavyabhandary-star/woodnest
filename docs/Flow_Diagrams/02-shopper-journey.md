# 2. Shopper journey

The full path a shopper takes, from the home page to a placed order.

```mermaid
flowchart TD
    H["Home / Shop by room / Search"] --> C["Catalogue<br/>filters: room, category, material, price"]
    H --> RH["AI Room Helper<br/>(see flow 6)"]
    RH --> PD
    C --> PD["Product page<br/>L x W x H cm, material, finish, price, photos, 3D view"]
    PD --> PIN{"Check pincode"}
    PIN -->|"not served"| NO["Sorry, we don't deliver to ... yet"]
    PIN -->|"served"| OK["Delivers to city<br/>expected in 5 to 10 days"]
    OK --> ADD["Add to cart / Wishlist"]
    PD --> ADD
    ADD --> LOGIN{"Logged in?"}
    LOGIN -->|"no"| LG["Login / Sign up"] --> ADD
    LOGIN -->|"yes"| CART["Cart<br/>quantity + assembly toggle per item<br/>Rs 499 x qty when ticked"]
    CART --> CO["Checkout<br/>name, phone, address, city, pincode"]
    CO --> SRV{"Server checks<br/>(see flow 3)"}
    SRV -->|"fails"| ERR["Clear message:<br/>pincode not served / empty cart / out of stock"] --> CART
    SRV -->|"passes"| PAY{"Payment"}
    PAY -->|"Stripe test page<br/>or simulated success"| DONE["Order placed<br/>delivery date saved<br/>cart items removed"]
    PAY -->|"failed / cancelled"| CART
    DONE --> OH["My orders -> order detail"]
    OH --> CAN["Cancel (before shipping)"]
    OH --> RET["Request return (30 days after delivery)"]
    OH --> REV["Write a review (buyers only)"]
```

**In plain words**

- Anyone can browse, search, check a pincode and use the Room Helper. Cart, wishlist, checkout and orders need a login.
- The pincode check on the product page is only a helpful preview. The real check happens again on the server at checkout, so the rule cannot be skipped.
- Assembly is chosen per item in the cart and costs Rs 499 for each unit of that item.
- Pages: [frontend/src/app/](../../frontend/src/app/) (`products`, `rooms`, `room-helper`, `cart`, `checkout`, `orders`, `wishlist`).
