import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "./prisma.js";

// AI helpers. Keys live only in environment variables (backend/.env locally, Render in production).
// Every caller must cope with these returning null: the store keeps working without AI.

export const ROOM_HELPER_MODEL = "claude-sonnet-5-5";
export const SUMMARY_MODEL = "claude-haiku-5-5";
const VOYAGE_MODEL = "voyage-4-lite";
export const EMBEDDING_DIMS = 512;

let client: Anthropic | null = null;
let pausedUntil = 0;

export function anthropic(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY || Date.now() < pausedUntil) return null;
  client ??= new Anthropic({ timeout: 45_000, maxRetries: 1 });
  return client;
}

/** "on", "off" (no key) or "paused" (the account can't be used right now, e.g. no credit). */
export function aiStatus(): "on" | "off" | "paused" {
  if (!process.env.ANTHROPIC_API_KEY) return "off";
  return Date.now() < pausedUntil ? "paused" : "on";
}

/** After an account problem (no credit, bad key), stop calling Claude for 30 minutes so pages stay fast. */
export function noteAiFailure(e: unknown) {
  const status = (e as { status?: number }).status;
  const msg = (e as Error).message ?? "";
  if (status === 401 || status === 403 || /credit balance/i.test(msg)) pausedUntil = Date.now() + 30 * 60_000;
}

export function voyageConfigured() {
  return Boolean(process.env.VOYAGE_API_KEY);
}

// Turns text into vectors with Voyage. "document" for products, "query" for what a shopper typed.
// Recent query embeddings, kept in memory. The same room and style asked twice needs no new
// Voyage call. This matters on the Voyage free tier (3 requests a minute until billing is added).
const queryCache = new Map<string, number[]>();
const QUERY_CACHE_MAX = 300;

export async function embed(texts: string[], inputType: "document" | "query"): Promise<number[][] | null> {
  const key = process.env.VOYAGE_API_KEY;
  if (!key || texts.length === 0) return null;
  const cacheKey = inputType === "query" && texts.length === 1 ? texts[0].trim().toLowerCase() : null;
  if (cacheKey && queryCache.has(cacheKey)) return [queryCache.get(cacheKey)!];
  const result = await callVoyage(key, texts, inputType);
  if (result && cacheKey) {
    if (queryCache.size >= QUERY_CACHE_MAX) queryCache.delete(queryCache.keys().next().value!);
    queryCache.set(cacheKey, result[0]);
  }
  return result;
}

async function callVoyage(key: string, texts: string[], inputType: "document" | "query"): Promise<number[][] | null> {
  try {
    const res = await fetch("https://api.voyageai.com/v1/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ input: texts, model: VOYAGE_MODEL, input_type: inputType, output_dimension: EMBEDDING_DIMS }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      console.error("Voyage error", res.status, (await res.text()).slice(0, 200));
      return null;
    }
    const data = (await res.json()) as { data: { embedding: number[]; index: number }[] };
    return data.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
  } catch (e) {
    console.error("Voyage request failed", (e as Error).message);
    return null;
  }
}

type EmbeddableProduct = {
  id: string; name: string; room: string; category: string; material: string; finish: string;
  description: string; lengthCm: number; widthCm: number; heightCm: number;
};

export function productText(p: EmbeddableProduct) {
  return `${p.name}. ${p.category} for the ${p.room.toLowerCase()} room. ${p.material}, ${p.finish} finish. ${p.lengthCm} x ${p.widthCm} x ${p.heightCm} cm. ${p.description}`;
}

// Stores embeddings for the given products (or every product missing one). Returns how many were stored.
export async function embedProducts(ids?: string[]): Promise<number> {
  if (!voyageConfigured()) return 0;
  const products = ids
    ? await prisma.product.findMany({ where: { id: { in: ids } } })
    : await prisma.$queryRaw<EmbeddableProduct[]>`SELECT id, name, room::text AS room, category, material, finish, description, "lengthCm", "widthCm", "heightCm" FROM "Product" WHERE embedding IS NULL`;
  let stored = 0;
  for (let i = 0; i < products.length; i += 64) {
    const batch = products.slice(i, i + 64);
    const vectors = await embed(batch.map(productText), "document");
    if (!vectors) break;
    for (let j = 0; j < batch.length; j++) {
      await prisma.$executeRaw`UPDATE "Product" SET embedding = ${JSON.stringify(vectors[j])}::vector WHERE id = ${batch[j].id}`;
      stored++;
    }
  }
  return stored;
}
