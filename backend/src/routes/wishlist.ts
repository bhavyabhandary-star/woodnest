import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { loadCart } from "./cart.js";

export const wishlistRouter = Router();
wishlistRouter.use(requireAuth);

// GET /api/wishlist: saved products, newest first.
wishlistRouter.get("/", async (req, res) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId: req.user!.id, product: { isActive: true } },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ items, productIds: items.map((i) => i.productId) });
});

// POST /api/wishlist/:productId: save (saving twice does nothing).
wishlistRouter.post("/:productId", async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.productId } });
  if (!product || !product.isActive) throw new HttpError(404, "Product not found.");
  await prisma.wishlistItem.upsert({
    where: { userId_productId: { userId: req.user!.id, productId: product.id } },
    update: {},
    create: { userId: req.user!.id, productId: product.id },
  });
  res.status(201).json({ saved: true });
});

wishlistRouter.delete("/:productId", async (req, res) => {
  await prisma.wishlistItem.deleteMany({ where: { userId: req.user!.id, productId: req.params.productId } });
  res.json({ saved: false });
});

// POST /api/wishlist/:productId/move-to-cart: one click from wishlist to cart (quantity 1).
wishlistRouter.post("/:productId/move-to-cart", async (req, res) => {
  const userId = req.user!.id;
  const item = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId: req.params.productId } },
    include: { product: true },
  });
  if (!item) throw new HttpError(404, "That product isn't in your wishlist.");
  if (!item.product.isActive || item.product.stock < 1) throw new HttpError(400, `${item.product.name} is out of stock.`);
  const inCart = await prisma.cartItem.findUnique({ where: { userId_productId: { userId, productId: item.productId } } });
  await prisma.$transaction([
    inCart
      ? prisma.cartItem.update({ where: { id: inCart.id }, data: { quantity: Math.min(inCart.quantity + 1, item.product.stock, 10) } })
      : prisma.cartItem.create({ data: { userId, productId: item.productId, quantity: 1 } }),
    prisma.wishlistItem.delete({ where: { id: item.id } }),
  ]);
  res.json(await loadCart(userId));
});
