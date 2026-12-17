// Adds any serviceable pincodes listed in seed.ts that the database doesn't have yet.
// Touches nothing else (no products, users or orders). Run: npm run db:pincodes
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const src = readFileSync(new URL("./seed.ts", import.meta.url), "utf8");
const rows = [...src.matchAll(/\{ code: "(\d{6})", city: "([^"]+)", state: "([^"]+)" \}/g)].map((m) => ({ code: m[1], city: m[2], state: m[3] }));

let added = 0;
for (const r of rows) {
  const had = await prisma.pincode.findUnique({ where: { code: r.code } });
  if (!had) {
    await prisma.pincode.create({ data: r });
    added++;
  }
}
console.log(`pincodes in seed: ${rows.length}, added: ${added}, active now: ${await prisma.pincode.count({ where: { active: true } })}`);
await prisma.$disconnect();
