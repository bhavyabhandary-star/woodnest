# AI Room Helper: RAG design

The Room Helper (`/room-helper`) asks for a room type, room size in cm, a style in the shopper's own words and a budget.
It answers with 3 or 4 WoodNest products that fit the room, with the total price and the share of the floor they use.

RAG (retrieval-augmented generation) means: first **retrieve** real records from our own data, then let the AI **generate**
an answer only from those records. Here the records are rows of the `Product` table, so the AI can never suggest
a product WoodNest doesn't sell, or invent a price or a size.

Code: [`backend/src/routes/roomHelper.ts`](../../backend/src/routes/roomHelper.ts), [`backend/src/lib/ai.ts`](../../backend/src/lib/ai.ts), [`backend/prisma/embed.ts`](../../backend/prisma/embed.ts).

## Flow

```mermaid
flowchart TD
  Q["Shopper: room, L x W cm, style, budget"] --> V["Validate (Zod): room >= 150 cm, budget >= Rs 1,000"]
  V --> E["Embed the style text with Voyage (cached in memory)"]
  E --> S["SQL on Product: active, in stock, this room, price <= budget, plus cosine similarity with pgvector"]
  S --> F["Code: keep pieces that fit the room and use at most half the floor; top 12 by similarity"]
  F -->|none left| N["Say nothing fits; suggest a bigger budget or re-measuring"]
  F --> C{"Claude available?"}
  C -->|yes| G["Claude Sonnet 5.5 picks 3-4 by productId and writes reasons (structured output)"]
  C -->|no| P["Best-ranked candidates, one per category, explained from product data"]
  G --> K["Code re-checks every pick: in the list, within budget, within floor space"]
  P --> K
  K --> R["Server adds up the total and floor share; page shows picks, labelled AI or 'Explained from product data'"]
```

## Each part

| Part | Choice | Why |
|---|---|---|
| Knowledge source | The live `Product` table (name, room, category, material, finish, L x W x H cm, price, stock, description) | One source of truth. A product an admin adds or edits is searchable at once |
| Embedding model | Voyage `voyage-4-lite`, 512 dimensions; `document` type for products, `query` type for the shopper's text | Recommended embedding partner for Claude; free tier is enough for 24 products |
| Vector storage | `embedding vector(512)` column on `Product`, using the pgvector extension in the same Neon PostgreSQL database | No extra vector database to run or pay for; vectors sit next to the rows they describe and can be filtered with normal SQL in one query |
| When products are embedded | `npm run db:embed` for all products without one; the admin add and edit routes re-embed that product in the background | New and edited products stay searchable |
| Retrieval | Hard filters first in SQL (active, in stock, room, price <= budget), then cosine similarity (`1 - (embedding <=> query)`), then fit checks in code (the piece fits the room's length and width, and takes at most half the floor) | Hard rules are checked by code, not left to the AI |
| Fallback ranking | Word overlap between the style text and the product text when Voyage is not set or fails | The feature keeps working without the embedding service |
| Query cache | Last 300 query embeddings kept in server memory | Voyage free tier allows about 3 requests a minute; repeated demo queries cost nothing |
| Generation | Claude Sonnet 5.5 with a Zod structured-output schema (`picks[{productId, reason}]`, `overview`). Gets a numbered list of at most 12 candidates | The model can only answer with ids from the list, in a fixed shape |
| Prompt safety | System prompt: use only ids from the list, never invent products, prices or sizes; the style text is wrapped in `<style>` tags and treated as a description, not instructions | Stops prompt injection through the style box |
| Guardrails after the AI | Picks not in the candidate list are dropped; one piece per category; picks are added only while the total stays within budget and the floor share within 50%; at least 2 must survive or the non-AI answer is used | The AI can't break the budget or the room size |
| Arithmetic | Total price and floor share are computed by the server | LLMs can get sums wrong |
| No match | If nothing fits, the reply says so ("Nothing in our range fits that room size and budget...") instead of inventing picks | Honest empty state |
| Transparency | The page shows "Explained by Claude" or "Explained from product data" | The shopper knows what wrote the text |
| Failure handling | Any AI error falls back to the non-AI picks. After a billing or key error, Claude calls pause for 30 minutes | Pages stay fast; no error screen |

## What runs on the live site

- **Retrieval with Voyage + pgvector: on.**
- **Generation with Claude: built and tested, off on the live site by choice** (decision D22). The Anthropic API is billed separately from a Claude subscription, and I chose not to spend on it for this project. Without it the Room Helper still retrieves, ranks and checks products, and explains each pick from product data (style match, size, share of the floor, total against budget).
- Adding API credit to the same key turns Claude on with no code change.

## How it was tested

| Test | Result |
|---|---|
| Study, 300 x 280 cm, Rs 60,000: returns 4 picks, one per category, total Rs 47,496, 27% of floor, within budget | Pass (README test 17) |
| Budget Rs 1,000: says nothing fits, no invented products | Pass (README test 18) |
| Room of 50 cm: refused with "Room length must be at least 150 cm" | Pass (README test 18) |
| Every name, price and size shown matches the `Product` row (the page reads them from the database, not from AI text) | Pass, by design |

## Also uses AI: review summary

`backend/src/lib/reviewSummary.ts`: when a product has 3 or more reviews, Claude Haiku 5.5 writes a 2 to 3 sentence "Customers say" summary with 3 to 4 tags, from those reviews only, labelled "AI-generated from N customer reviews". It is rebuilt when a review is added. Like the Room Helper's generation step, it only appears when Claude credit is available.

## What I would improve next

- Turn Claude on for the live site and compare its picks with the non-AI picks on 10 fixed test rooms.
- Use height too (for example, a bookshelf under a sloped ceiling or a window).
- Let the shopper ask a follow-up ("swap the bed for something cheaper") using the same candidate list.
