# 6. AI flows

Both AI features follow the same rule: the server picks the facts from the database, the AI only chooses among them and explains, and if the AI fails the shopper still gets a useful result.

## 6a. AI Room Helper

Code: [backend/src/routes/roomHelper.ts](../../backend/src/routes/roomHelper.ts).

```mermaid
flowchart TD
    I["Shopper enters: room type, room L x W cm,<br/>style words, budget"] --> V{"Input valid?<br/>room 150 to 2000 cm, budget >= Rs 1,000"}
    V -->|"no"| E["400 with the field message"]
    V -->|"yes"| SQL["1. Retrieve (SQL): active, in stock,<br/>same room, price <= budget"]
    SQL --> FIT["Keep only pieces that fit the room<br/>and use at most half the floor"]
    FIT --> RANK{"Style embedding available?<br/>(Voyage + pgvector)"}
    RANK -->|"yes"| VEC["Rank by vector similarity to the style"]
    RANK -->|"no"| KW["Rank by matching words"]
    VEC --> NONE{"Any candidates?"}
    KW --> NONE
    NONE -->|"no"| MSG["Nothing fits: try a bigger budget<br/>or check measurements"]
    NONE -->|"yes"| AI{"2. Claude available?"}
    AI -->|"yes"| GEN["Claude picks 3 to 4 from the numbered list<br/>and writes a reason for each"]
    GEN --> CHK["3. Server re-checks every pick:<br/>is it in the list? one per category,<br/>within budget and floor space"]
    CHK -->|"2+ picks kept"| OUT["Show picks + reasons<br/>labelled as AI-generated"]
    CHK -->|"fewer than 2"| FB
    AI -->|"no key / error / refusal"| FB["Fallback: best-ranked candidates that fit together,<br/>reasons written from product data"]
    FB --> OUT2["Show picks (no AI label)"]
    OUT --> TOT["Total and floor % computed by the server"]
    OUT2 --> TOT
```

## 6b. "Customers say" review summary

Code: [backend/src/routes/reviews.ts](../../backend/src/routes/reviews.ts), [backend/src/lib/reviewSummary.ts](../../backend/src/lib/reviewSummary.ts).

```mermaid
flowchart TD
    W["Logged-in shopper posts a review<br/>(1 to 5 stars + text)"] --> B{"Has this user bought<br/>the product?"}
    B -->|"no"| X["403 Only customers who bought this product can review it"]
    B -->|"yes"| S["Save or update their one review"]
    S --> N{"3 or more reviews?"}
    N -->|"no"| D["No summary (old one removed)"]
    N -->|"yes"| CH{"Review count changed<br/>since the last summary?"}
    CH -->|"no"| K["Keep the saved summary"]
    CH -->|"yes"| C["Claude summarises the reviews only:<br/>2 to 3 sentences + 3 to 4 tags"]
    C -->|"ok"| SV["Save summary<br/>shown as AI-generated from customer reviews"]
    C -->|"fails"| K
```

## 6c. Shop assistant ("Ask WoodNest")

Code: [backend/src/routes/assistant.ts](../../backend/src/routes/assistant.ts), [backend/src/lib/assistantKb.ts](../../backend/src/lib/assistantKb.ts), [frontend/src/components/ShopAssistant.tsx](../../frontend/src/components/ShopAssistant.tsx).

```mermaid
flowchart TD
    O["Shopper opens a product"] --> P["GET /api/assistant/product/:slug"]
    P --> PP["Pairings from the database<br/>(matching categories, same finish first)<br/>+ care note for its material"]
    Q["Shopper types a question"] --> R{"What is it?"}
    R -->|"6-digit pincode"| PIN["Pincode check: city and 5 to 10 day window"]
    R -->|"goes with / my cart"| GW["Pairings for the product or cart"]
    R -->|"theme name"| COL["Products in that collection"]
    R -->|"budget, room, category or material"| S["Product search in the database<br/>(prices and sizes from the database)"]
    R -->|"anything else"| KB["Retrieve the closest notes<br/>(Voyage vectors, or keywords)"]
    KB --> PH{"Claude available?"}
    PH -->|"yes"| C["Claude Haiku words the answer<br/>from the retrieved notes only"]
    PH -->|"no"| N["Show the note text as it is"]
```

The assistant never makes up products or prices: every product it shows comes from the database, and the answer always lists which notes it used ("From our notes: …").

**In plain words**

- Claude never sees the whole catalogue and can't add products: it gets a short numbered list that already fits the room and budget, and any id it returns that isn't on the list is thrown away.
- Prices, the total and the floor-space percentage are always worked out by the server, not by the AI.
- Shopper text (style words, reviews) is passed to Claude marked as data, so instructions hidden inside it are ignored.
- If Claude is unavailable, the Room Helper still shows sensible picks, and products keep their last good summary instead of showing an error.
