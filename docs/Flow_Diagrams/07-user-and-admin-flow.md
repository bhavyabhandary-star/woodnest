# 7. Shopper and admin flow

The whole app on one page: the shopper journey and the admin workflow, as built on 18 Dec 2026. A rendered picture is in [woodnest-user-admin-flow.png](woodnest-user-admin-flow.png).

## Shopper

```mermaid
flowchart TB
    START(["Visitor opens woodnest-black.vercel.app"]) --> HOME["Home"]

        HOME --> DISC{"How to find furniture?"}
        DISC -->|"Search / filter"| CAT["Shop all<br/>room, category, material, price, sort"]
        DISC -->|"Shop by room"| ROOM["Room pages<br/>Living, Bedroom, Dining, Study"]
        DISC -->|"Themed collections"| COLL["Collections<br/>Traveller, Chess Club, Wizard's Library,<br/>Artist's Studio, Luxury"]
        DISC -->|"AI Room Helper"| RH["Room type + size in cm + style + budget<br/>Voyage retrieval -> 3 to 4 picks that fit, total vs budget"]
        DISC -->|"Ask WoodNest chat"| AW["Care, delivery, assembly, returns,<br/>product search, pincode check"]
        CAT --> PD
        ROOM --> PD
        COLL --> PD
        RH --> PD
        AW --> PD
        PD["Product page<br/>L x W x H cm, material, finish, price, stock<br/>photos, 3D view, finish and fabric swap"]
        PD --> PIN{"Check pincode"}
        PIN -->|"not a real Indian pincode"| PE1["Clear message: invalid pincode"]
        PIN -->|"real but not served"| PE2["Clear message: we don't deliver there yet"]
        PIN -->|"served (48 pincodes)"| POK["Delivers to city<br/>expected 5 to 10 days"]
        POK --> ADD["Add to cart (fly-in) / Wishlist"]
        PD --> DR["Design Your Room (3D)<br/>place living-room pieces at real size"]
        DR --> ADD
        ADD --> LOG{"Logged in?"}
        LOG -->|"no"| AUTH["Sign up / Log in"] --> ADD
        LOG -->|"yes"| CART["Cart saved in database<br/>quantity + assembly toggle (Rs 499 x qty)"]
        CART --> CO["Checkout<br/>name, phone, address, pincode, Use my location"]
        CO --> SRV{"Server re-checks pincode,<br/>cart, stock, prices"}
        SRV -->|"fails"| CERR["Clear error"] --> CART
        SRV -->|"passes"| PAY{"Simulated payment"}
        PAY -->|"Fail"| PFAIL["Order cancelled, cart kept"] --> CART
        PAY -->|"Pay"| PLACED["Order PLACED + PAID<br/>delivery window saved, stock reduced, cart emptied"]
        PLACED --> MY["My orders + order detail<br/>truck tracker"]
        MY --> CAN["Cancel (before shipping)"]
        MY --> RET["Request return<br/>(within 30 days of delivery)"]
        MY --> REV["Write a review (buyers only)"]


    classDef err fill:#fdecec,stroke:#b54848,color:#5c1d1d
    classDef ok fill:#e9f6ec,stroke:#2f7d43,color:#173d21
    class PE1,PE2,CERR,PFAIL err
    class POK,PLACED ok
```

## Admin

```mermaid
flowchart TB
    ALOG(["Admin logs in at /login<br/>(same login as shoppers)"]) --> ROLE{"Role is ADMIN?<br/>(checked on the server)"}
    ROLE -->|"no"| DENY["403 Admins only"]
    ROLE -->|"yes: sent straight to /admin"| DASH["Admin dashboard<br/>store stats"]
    DASH --> APROD["Products<br/>add / edit with live preview, hide"]
    DASH --> APIN["Serviceable pincodes<br/>add, pause, resume"]
    DASH --> AORD["Orders<br/>all shoppers' orders"]
    DASH --> ARET["Returns<br/>requests from shoppers"]
    APROD --> S1["New or edited product<br/>shows in the store"]
    APIN --> S2["Pincode check and checkout<br/>use the new list at once"]
    AORD --> ST{"Move the order"}
    ST -->|"Ship"| SH["SHIPPED<br/>truck tracker moves on"]
    SH -->|"Deliver"| DL["DELIVERED<br/>30-day return window opens"]
    ST -->|"Cancel"| CX["CANCELLED<br/>stock back, payment Refunded"]
    SH -->|"Cancel"| CX
    ARET --> DEC{"Decide"}
    DEC -->|"Approve"| AP["Payment Refunded<br/>stock goes back up"]
    DEC -->|"Reject"| RJ["Optional note<br/>shown to the shopper"]
    classDef err fill:#fdecec,stroke:#b54848,color:#5c1d1d
    classDef ok fill:#e9f6ec,stroke:#2f7d43,color:#173d21
    classDef adm fill:#eef4ee,stroke:#3d6b47,color:#1e3523
    class DENY,CX err
    class S1,S2,DL,AP ok
    class DASH,APROD,APIN,AORD,ARET adm
```

**How the two sides connect**

- There is one login page for everyone. After login, an admin goes straight to `/admin`; a shopper goes back to the page they came from. The shop's menu has no Admin link.

- A product the admin adds or edits shows in the store straight away; hiding it removes it from the shop.
- The admin's serviceable pincode list is what the product-page pincode check and the server-side checkout check use.
- Admin order moves (Ship, Deliver, Cancel) move the shopper's truck tracker; Deliver opens the 30-day return window.
- A shopper's return request appears on the admin Returns page; approving it marks the payment Refunded and restocks the item.
- Detail for each step: flows [3](03-checkout-and-payment.md) (checkout), [4](04-order-lifecycle.md) (order statuses and returns), [5](05-auth-and-roles.md) (login and roles), [6](06-ai-flows.md) (AI).
