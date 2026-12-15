import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { ASSEMBLY_FEE_PER_UNIT, MAX_QTY_PER_ITEM, priceCart, priceLine } from "../lib/rules.js";

export const cartRouter = Router();
cartRouter.use(requireAuth);

// Builds the cart the shopper sees. Every price is read from the Product table.
export async function loadCart(userId: string) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });
  const lines = items.map((i) => ({
    id: i.id,
    quantity: i.quantity,
    assembly: i.assembly,
    product: i.product,
    ...priceLine({ price: i.product.price, quantity: i.quantity, assembly: i.assembly }),
  }));
  const totals = priceCart(items.map((i) => ({ price: i.product.price, quantity: i.quantity, assembly: i.assembly })));
  const count = items.reduce((n, i) => n + i.quantity, 0);
  return { items: lines, count, assemblyFeePerUnit: ASSEMBLY_FEE_PER_UNIT, ...totals };
}

cartRouter.get("/", async (req, res) => {
  res.json(await loadCart(req.user!.id));
});

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(MAX_QTY_PER_ITEM).default(1),
  assembly: z.boolean().optional(),
});

// POST /api/cart: add a product. If it is already in the cart, add to its quantity.
cartRouter.post("/", async (req, res) => {
  const body = addSchema.parse(req.body);
  const userId = req.user!.id;
  const product = await prisma.product.findUnique({ where: { id: body.productId } });
  if (!product || !product.isActive) throw new HttpError(404, "Product not found.");
  if (product.stock < 1) throw new HttpError(400, `${product.name} is out of stock.`);

  const existing = await prisma.cartItem.findUnique({ where: { userId_productId: { userId, productId: product.id } } });
  const newQty = (existing?.quantity ?? 0) + body.quantity;
  if (newQty > Math.min(product.stock, MAX_QTY_PER_ITEM)) {
    throw new HttpError(400, `Only ${Math.min(product.stock, MAX_QTY_PER_ITEM)} of ${product.name} can be ordered.`);
  }
  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty, assembly: body.assembly ?? existing.assembly },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId, productId: product.id, quantity: body.quantity, assembly: body.assembly ?? false },
    });
  }
  res.status(201).json(await loadCart(userId));
});

const updateSchema = z.object({
  quantity: z.number().int().min(1).max(MAX_QTY_PER_ITEM).optional(),
  assembly: z.boolean().optional(),
});

// PATCH /api/cart/:itemId: change quantity or the assembly toggle.
cartRouter.patch("/:itemId", async (req, res) => {
  const body = updateSchema.parse(req.body);
  const userId = req.user!.id;
  // Filtering by userId too means a shopper can never change someone else's cart row.
  const item = await prisma.cartItem.findFirst({ where: { id: req.params.itemId, userId }, include: { product: true } });
  if (!item) throw new HttpError(404, "Cart item not found.");
  if (body.quantity !== undefined && body.quantity > item.product.stock) {
    throw new HttpError(400, `Only ${item.product.stock} of ${item.product.name} in stock.`);
  }
  await prisma.cartItem.update({ where: { id: item.id }, data: body });
  res.json(await loadCart(userId));
});

cartRouter.delete("/:itemId", async (req, res) => {
  const userId = req.user!.id;
  await prisma.cartItem.deleteMany({ where: { id: req.params.itemId, userId } });
  res.json(await loadCart(userId));
});
