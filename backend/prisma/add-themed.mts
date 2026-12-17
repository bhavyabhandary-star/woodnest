// Adds the themed-collection products (prisma/themed-products.ts) that the database doesn't have yet,
// then stores their search embeddings if Voyage is set up. Touches nothing else. Run: npm run db:themed
import { PrismaClient } from "@prisma/client";
import { themedProducts } from "./themed-products.ts";
import { embedProducts } from "../src/lib/ai.ts";

const prisma = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const added: string[] = [];
for (const p of themedProducts) {
  const slug = slugify(p.name);
  if (await prisma.product.findUnique({ where: { slug } })) continue;
  const row = await prisma.product.create({
    data: {
      slug, name: p.name, description: p.description, room: p.room, category: p.category,
      lengthCm: p.l, widthCm: p.w, heightCm: p.h, material: p.material, finish: p.finish,
      price: p.price, stock: p.stock, isActive: true,
    },
  });
  added.push(row.id);
}
const embedded = added.length ? await embedProducts(added) : 0;
console.log(`themed products: ${themedProducts.length}, added: ${added.length}, embedded: ${embedded}, active products now: ${await prisma.product.count({ where: { isActive: true } })}`);
await prisma.$disconnect();
