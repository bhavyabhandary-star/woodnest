// Stores Voyage embeddings for every product that doesn't have one yet. Safe to re-run.
import { embedProducts } from "../src/lib/ai.js";
import { prisma } from "../src/lib/prisma.js";

try {
  process.loadEnvFile();
} catch {}

async function main() {
  if (!process.env.VOYAGE_API_KEY) {
    console.log("VOYAGE_API_KEY is not set: skipping embeddings (the Room Helper will rank by keywords).");
    return;
  }
  const n = await embedProducts();
  console.log(`Embedded ${n} product(s).`);
}

main().finally(() => prisma.$disconnect());
