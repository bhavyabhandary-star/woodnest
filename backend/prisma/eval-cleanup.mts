// Removes everything the automated eval (../Eval/tests) created: shoppers on the eval test domain,
// their orders, carts and wishlists, and admin test products (slug starting "eval-test-").
// Stock for any order still holding it (placed, shipped, delivered without an approved return) is put back.
// Run: npm run eval:cleanup
import { PrismaClient } from "@prisma/client";

try {
  process.loadEnvFile();
} catch {}
const prisma = new PrismaClient();
const users = await prisma.user.findMany({ where: { email: { endsWith: "@woodnest-eval.test" } }, select: { id: true } });
const ids = users.map((u) => u.id);
const orders = await prisma.order.findMany({ where: { userId: { in: ids } }, include: { items: true, returnRequest: true } });
let restored = 0;
for (const o of orders) {
  const holdsStock = ["PLACED", "SHIPPED", "DELIVERED"].includes(o.status) && o.returnRequest?.status !== "APPROVED";
  if (!holdsStock) continue;
  for (const i of o.items) {
    await prisma.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
    restored += i.quantity;
  }
}
await prisma.order.deleteMany({ where: { userId: { in: ids } } });
await prisma.user.deleteMany({ where: { id: { in: ids } } });
const products = await prisma.product.deleteMany({ where: { slug: { startsWith: "eval-test-" } } });
console.log(`eval cleanup: ${users.length} test users, ${orders.length} orders, ${products.count} test products removed; ${restored} units of stock put back; products now ${await prisma.product.count()}`);
await prisma.$disconnect();
