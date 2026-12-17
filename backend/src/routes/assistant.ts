import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { anthropic, embed, noteAiFailure, SUMMARY_MODEL } from "../lib/ai.js";
import { KB, PAIRS, careFor, type KbChunk } from "../lib/assistantKb.js";
import { checkIndianPincode } from "../lib/indiaPincode.js";
import { formatInr } from "../lib/rules.js";
import { COLLECTIONS, collectionInText } from "../lib/collections.js";

// Shop assistant: answers care, delivery, assembly, returns and payment questions from a small knowledge base,
// suggests products (search, "what goes with this"), and checks pincodes.
// Retrieval: keyword scoring over the notes, plus Voyage embeddings when available (RAG). Products come from the database.
// Wording: Claude Haiku writes the reply from the retrieved notes when AI is on; otherwise a template does.

export const assistantRouter = Router();

type Card = { slug: string; name: string; price: number; category: string; finish: string; lengthCm: number; widthCm: number; heightCm: number; imageUrl: string | null; reason?: string };
type Reply = { reply: string; products: Card[]; sources: { id: string; title: string }[]; suggestions: string[]; ai: boolean };

const cardSelect = { slug: true, name: true, price: true, category: true, finish: true, lengthCm: true, widthCm: true, heightCm: true, imageUrl: true } as const;

const tokens = (s: string) => s.toLowerCase().replace(/₹/g, " ").split(/[^a-z0-9]+/).filter((w) => w.length > 2);

// ---------- knowledge base retrieval ----------
let kbVectors: number[][] | null | undefined; // undefined = not tried yet; null = unavailable
async function kbEmbeddings() {
  if (kbVectors !== undefined) return kbVectors;
  kbVectors = await embed(KB.map((k) => `${k.title}. ${k.text}`), "document"); // one call for all notes, cached
  return kbVectors;
}
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

async function retrieve(question: string, k = 2): Promise<{ chunks: KbChunk[]; method: "vector" | "keyword" }> {
  const q = new Set(tokens(question));
  const keyword = KB.map((c) => {
    const hay = tokens(`${c.title} ${c.tags.join(" ")}`);
    const body = tokens(c.text);
    let score = 0;
    for (const w of q) {
      if (c.tags.some((t) => t === w || t.startsWith(w) || w.startsWith(t))) score += 3;
      else if (hay.includes(w)) score += 2;
      else if (body.includes(w)) score += 0.5;
    }
    return { c, score };
  });
  const vectors = await kbEmbeddings();
  const qv = vectors ? await embed([question], "query") : null;
  if (vectors && qv) {
    const ranked = keyword
      .map((x, i) => ({ ...x, score: dot(vectors[i], qv[0]) + x.score * 0.03 }))
      .sort((a, b) => b.score - a.score);
    return { chunks: ranked.filter((x) => x.score > 0.35).slice(0, k).map((x) => x.c), method: "vector" };
  }
  return { chunks: keyword.filter((x) => x.score >= 2).sort((a, b) => b.score - a.score).slice(0, k).map((x) => x.c), method: "keyword" };
}

// ---------- product helpers ----------
async function pairingsFor(slugs: string[], limit = 3): Promise<Card[]> {
  const base = await prisma.product.findMany({ where: { slug: { in: slugs } }, select: { slug: true, category: true, room: true, finish: true } });
  if (base.length === 0) return [];
  const have = new Set(base.map((b) => b.category.toLowerCase()));
  const wanted: string[] = [];
  for (const b of base) for (const c of PAIRS[b.category.toLowerCase()] ?? []) if (!have.has(c.toLowerCase()) && !wanted.includes(c)) wanted.push(c);
  const finishes = new Set(base.map((b) => b.finish));
  const rows = await prisma.product.findMany({
    where: { isActive: true, stock: { gt: 0 }, category: { in: wanted }, slug: { notIn: slugs } },
    select: cardSelect,
  });
  // order by the pairing list, then prefer the same finish so the set matches
  const ranked = rows.sort((a, b) => wanted.indexOf(a.category) - wanted.indexOf(b.category) || Number(finishes.has(b.finish)) - Number(finishes.has(a.finish)));
  const out: Card[] = [];
  for (const r of ranked) {
    if (out.length >= limit) break;
    if (out.some((o) => o.category === r.category)) continue;
    out.push({ ...r, reason: finishes.has(r.finish) ? `Same ${r.finish.toLowerCase()} finish` : `Completes the ${r.category.toLowerCase()} spot` });
  }
  return out;
}

const ROOMS: Record<string, "LIVING" | "BEDROOM" | "DINING" | "STUDY"> = { living: "LIVING", lounge: "LIVING", hall: "LIVING", bedroom: "BEDROOM", bed: "BEDROOM", dining: "DINING", kitchen: "DINING", study: "STUDY", office: "STUDY", work: "STUDY" };

async function searchProducts(message: string): Promise<{ cards: Card[]; budget?: number }> {
  const m = message.toLowerCase().replace(/,/g, "");
  const money = m.match(/(?:under|below|less than|upto|up to|within|max|budget)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(k|thousand|lakh)?/);
  let budget: number | undefined;
  if (money) {
    budget = Number(money[1]) * (money[2] === "lakh" ? 100000 : money[2] ? 1000 : 1);
  }
  const room = Object.entries(ROOMS).find(([w]) => new RegExp(`\\b${w}`).test(m))?.[1];
  const categories = (await prisma.product.findMany({ where: { isActive: true }, distinct: ["category"], select: { category: true } })).map((c) => c.category);
  const cat = categories.find((c) => m.includes(c.toLowerCase()) || m.includes(c.toLowerCase().replace(/ /g, "")) || m.includes(`${c.toLowerCase()}s`) || (c.toLowerCase().endsWith("y") && m.includes(c.toLowerCase().slice(0, -1) + "ies")));
  const catAlias = !cat ? (/\btable\b/.test(m) ? "Dining Table" : /\bchair/.test(m) ? "Dining Chair" : /\bdesk/.test(m) ? "Study Desk" : /\bshel/.test(m) ? "Bookshelf" : /\bcupboard|almirah/.test(m) ? "Wardrobe" : undefined) : undefined;
  const category = cat ?? catAlias;
  const material = ["sheesham", "teak", "mango", "pine", "oak", "walnut", "white wash"].find((w) => m.includes(w));
  if (!category && !room && !budget && !material) return { cards: [] }; // nothing product-like in the message
  const rows = await prisma.product.findMany({
    where: {
      isActive: true,
      stock: { gt: 0 },
      ...(budget ? { price: { lte: budget } } : {}),
      ...(room ? { room } : {}),
      ...(category ? { category } : {}),
      ...(material ? { OR: [{ material: { contains: material, mode: "insensitive" } }, { finish: { contains: material, mode: "insensitive" } }] } : {}),
    },
    select: cardSelect,
    orderBy: { price: "asc" },
    take: 4,
  });
  return { cards: rows, budget };
}

// ---------- wording ----------
async function phrase(question: string, notes: KbChunk[], cards: Card[], fallback: string): Promise<{ text: string; ai: boolean }> {
  const client = anthropic();
  if (!client) return { text: fallback, ai: false };
  try {
    const context = [
      ...notes.map((n) => `<note title="${n.title}">${n.text}</note>`),
      ...cards.map((c) => `<product name="${c.name}" price="${formatInr(c.price)}" size="${c.lengthCm}x${c.widthCm}x${c.heightCm} cm" finish="${c.finish}"/>`),
    ].join("\n");
    const r = await client.messages.create({
      model: SUMMARY_MODEL,
      max_tokens: 700,
      output_config: { effort: "low" },
      system:
        "You are WoodNest's friendly shop assistant for an Indian furniture store. Answer in 2 to 4 short sentences, using only the notes and products given. If they don't cover the question, say so and suggest what the shopper can ask. Use ₹ for prices. No markdown headings.",
      messages: [{ role: "user", content: `${context}\n\nShopper: ${question.replace(/</g, "‹")}` }],
    });
    if (r.stop_reason === "refusal") return { text: fallback, ai: false };
    const text = r.content.filter((b) => b.type === "text").map((b) => (b as { text: string }).text).join("").trim();
    return text ? { text, ai: true } : { text: fallback, ai: false };
  } catch (e) {
    noteAiFailure(e);
    return { text: fallback, ai: false };
  }
}

const DEFAULT_CHIPS = ["What goes with my cart?", "How do I care for sheesham?", "Sofas under ₹45,000", "Do you deliver to 560110?", "How does assembly work?"];

// GET /api/assistant/product/:slug: what the assistant says when a shopper opens a product.
assistantRouter.get("/product/:slug", async (req, res) => {
  const p = await prisma.product.findUnique({ where: { slug: String(req.params.slug) } });
  if (!p || !p.isActive) return res.status(404).json({ error: "Product not found" });
  const [pairs, care] = await Promise.all([pairingsFor([p.slug]), Promise.resolve(careFor(p.material, p.category))]);
  const reply: Reply = {
    reply: `The ${p.name} is ${p.lengthCm} × ${p.widthCm} × ${p.heightCm} cm in ${p.material.toLowerCase()} with a ${p.finish.toLowerCase()} finish.${pairs.length ? " These go well with it:" : ""}`,
    products: pairs,
    sources: care.map((c) => ({ id: c.id, title: c.title })),
    suggestions: [`How do I care for ${p.material.split(" ")[0].toLowerCase()}?`, "How does assembly work?", "When will it arrive?", ...(pairs[0] ? [`More ${pairs[0].category.toLowerCase()}s`] : [])],
    ai: false,
  };
  res.json({ ...reply, care: care.map((c) => ({ title: c.title, text: c.text })) });
});

const chatSchema = z.object({ message: z.string().trim().min(1).max(500), slug: z.string().max(120).optional() });

// POST /api/assistant/chat
assistantRouter.post("/chat", async (req, res) => {
  const { message, slug } = chatSchema.parse(req.body);
  const m = message.toLowerCase();

  // 1. Pincode check
  const pin = message.match(/\b\d{6}\b/)?.[0];
  if (pin) {
    const served = await prisma.pincode.findUnique({ where: { code: pin } });
    if (served?.active) {
      return res.json({ reply: `Yes, we deliver to ${pin} in ${served.city}. Orders arrive in 5 to 10 days, and delivery is free.`, products: [], sources: [{ id: "delivery", title: "Delivery times and areas" }], suggestions: ["How does assembly work?", "What's your return policy?"], ai: false } satisfies Reply);
    }
    const india = await checkIndianPincode(pin);
    return res.json({
      reply: india.valid
        ? `${pin} is a valid pincode${india.place ? ` in ${india.place}` : ""}, but we don't deliver there yet.`
        : `${pin} doesn't look like a valid Indian pincode. Please check the number.`,
      products: [], sources: [{ id: "delivery", title: "Delivery times and areas" }], suggestions: ["Which cities do you deliver to?"], ai: false,
    } satisfies Reply);
  }

  // 2. "What goes with ..." from the cart, or the product being viewed
  if (/goes with|go with|match|pair|complete|add to|what else|recommend|suggest|my cart/.test(m) && !/care|clean/.test(m)) {
    let slugs: string[] = [];
    if (/cart/.test(m) && req.user) slugs = (await prisma.cartItem.findMany({ where: { userId: req.user.id }, select: { product: { select: { slug: true } } } })).map((c) => c.product.slug);
    if (slugs.length === 0 && slug) slugs = [slug];
    if (slugs.length === 0 && /cart/.test(m) && !req.user) {
      return res.json({ reply: "Log in and add something to your cart, and I'll suggest pieces that go with it. Or open any product and ask me what goes with it.", products: [], sources: [], suggestions: DEFAULT_CHIPS.slice(1), ai: false } satisfies Reply);
    }
    if (slugs.length) {
      const cards = await pairingsFor(slugs, 4);
      const fallback = cards.length ? `These would complete the look, and they're all in stock:` : "Your picks already cover the essentials for that room. Try asking for something specific, like a bookshelf under ₹15,000.";
      const { text, ai } = await phrase(message, [], cards, fallback);
      return res.json({ reply: text, products: cards, sources: [], suggestions: ["How do I care for it?", "How does assembly work?"], ai } satisfies Reply);
    }
  }

  // 2b. Themed collections ("anything for a chess lover?", "luxury pieces")
  const theme = collectionInText(m);
  if (theme && !/care|clean|polish|return|refund|deliver|assembl|pay/.test(m)) {
    const c = COLLECTIONS[theme];
    const cards = await prisma.product.findMany({ where: { isActive: true, stock: { gt: 0 }, slug: { in: c.slugs } }, select: cardSelect, orderBy: { price: "asc" }, take: 4 });
    if (cards.length) {
      const fallback = `Our ${c.name} collection has ${c.slugs.length} pieces. Here are a few, cheapest first. See them all under Collections.`;
      const { text, ai } = await phrase(message, [], cards, fallback);
      return res.json({ reply: text, products: cards, sources: [], suggestions: ["What goes with it?", "Show me luxury pieces", "Anything for an artist?"], ai } satisfies Reply);
    }
  }

  // 3. Product search ("sofas under 40k", "teak bed", "study chair")
  const careish = /care|clean|polish|oil|stain|scratch|maintain|wash|dust|termite|monsoon|return|refund|deliver|assembl|pay|fit|measure/.test(m);
  if (!careish) {
    const { cards, budget } = await searchProducts(message);
    if (cards.length) {
      const fallback = `Here ${cards.length === 1 ? "is 1 piece" : `are ${cards.length} pieces`}${budget ? ` under ${formatInr(budget)}` : ""}, cheapest first:`;
      const { text, ai } = await phrase(message, [], cards, fallback);
      return res.json({ reply: text, products: cards, sources: [], suggestions: ["What goes with it?", "How do I care for it?"], ai } satisfies Reply);
    }
  }

  // 4. Knowledge base (RAG). "it" means the product being viewed.
  let question = message;
  let viewed: { material: string; category: string; name: string } | null = null;
  if (slug && /\b(it|this|its)\b/.test(m)) {
    viewed = await prisma.product.findUnique({ where: { slug }, select: { material: true, category: true, name: true } });
    if (viewed) question = `${message} (${viewed.name}, ${viewed.material}, ${viewed.category})`;
  }
  let { chunks } = await retrieve(question);
  if (viewed && /care|clean|polish|oil|maintain/.test(m)) chunks = careFor(viewed.material, viewed.category);
  if (chunks.length === 0) {
    return res.json({
      reply: "I can help with furniture care, delivery, assembly, returns and finding pieces. Try one of these:",
      products: [], sources: [], suggestions: DEFAULT_CHIPS, ai: false,
    } satisfies Reply);
  }
  const fallback = chunks[0].text;
  const { text, ai } = await phrase(message, chunks, [], fallback);
  res.json({
    reply: text,
    products: [],
    sources: chunks.map((c) => ({ id: c.id, title: c.title })),
    suggestions: chunks[1] ? [chunks[1].title] : DEFAULT_CHIPS.slice(2, 4),
    ai,
  } satisfies Reply);
});
