import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireAdmin } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { embedProducts } from "../lib/ai.js";

export const adminRouter = Router();

// Every admin route checks the role stored in the database, not just the token.
adminRouter.use(requireAdmin, async (req, _res, next) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: { role: true } });
  if (user?.role !== "ADMIN") return next(new HttpError(403, "Admins only.", "FORBIDDEN"));
  next();
});

// ---------- Dashboard ----------
adminRouter.get("/stats", async (_req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const paid = { paymentStatus: "PAID" as const };
  const [productCount, activePincodes, ordersToday, revenueToday, orders7d, revenue7d, pendingShip, assemblyLines, allLines, lowStock] =
    await Promise.all([
      prisma.product.count({ where: { isActive: true } }),
      prisma.pincode.count({ where: { active: true } }),
      prisma.order.count({ where: { ...paid, createdAt: { gte: startOfToday } } }),
      prisma.order.aggregate({ where: { ...paid, createdAt: { gte: startOfToday } }, _sum: { total: true } }),
      prisma.order.count({ where: { ...paid, createdAt: { gte: weekAgo } } }),
      prisma.order.aggregate({ where: { ...paid, createdAt: { gte: weekAgo } }, _sum: { total: true } }),
      prisma.order.count({ where: { status: "PLACED" } }),
      prisma.orderItem.count({ where: { assembly: true, order: paid } }),
      prisma.orderItem.count({ where: { order: paid } }),
      prisma.product.findMany({ where: { isActive: true, stock: { lte: 3 } }, select: { id: true, name: true, stock: true }, orderBy: { stock: "asc" } }),
    ]);
  res.json({
    productCount,
    activePincodes,
    ordersToday,
    revenueToday: revenueToday._sum.total ?? 0,
    orders7d,
    revenue7d: revenue7d._sum.total ?? 0,
    pendingShip,
    openReturns: await prisma.returnRequest.count({ where: { status: "REQUESTED" } }),
    assemblyShare: allLines ? Math.round((assemblyLines / allLines) * 100) : 0,
    lowStock,
  });
});

// ---------- Products ----------
const productSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, numbers and dashes")
    .max(100)
    .optional(),
  description: z.string().trim().min(10, "Write at least a sentence").max(2000),
  room: z.enum(["LIVING", "BEDROOM", "DINING", "STUDY"]),
  category: z.string().trim().min(2).max(50),
  lengthCm: z.coerce.number().int().min(1).max(1000),
  widthCm: z.coerce.number().int().min(1).max(1000),
  heightCm: z.coerce.number().int().min(1).max(1000),
  material: z.string().trim().min(2).max(60),
  finish: z.string().trim().min(2).max(60),
  price: z.coerce.number().int().min(1).max(10_000_000),
  stock: z.coerce.number().int().min(0).max(100_000),
  imageUrl: z.string().trim().url().max(500).optional().or(z.literal("").transform(() => undefined)),
  isActive: z.boolean().optional(),
});

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
}

async function uniqueSlug(base: string, ignoreId?: string) {
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await prisma.product.findUnique({ where: { slug } });
    if (!clash || clash.id === ignoreId) return slug;
    slug = `${base}-${n}`;
  }
}

adminRouter.get("/products", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const where: Prisma.ProductWhereInput = q ? { name: { contains: q, mode: "insensitive" } } : {};
  const products = await prisma.product.findMany({ where, orderBy: { updatedAt: "desc" } });
  res.json({ products });
});

adminRouter.get("/products/:id", async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) throw new HttpError(404, "Product not found.");
  res.json({ product });
});

adminRouter.post("/products", async (req, res) => {
  const body = productSchema.parse(req.body);
  const slug = await uniqueSlug(body.slug || slugify(body.name));
  const product = await prisma.product.create({ data: { ...body, slug, imageUrl: body.imageUrl ?? null } });
  void embedProducts([product.id]); // so the Room Helper can find it (skipped without a Voyage key)
  res.status(201).json({ product });
});

adminRouter.patch("/products/:id", async (req, res) => {
  const body = productSchema.partial().parse(req.body);
  const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new HttpError(404, "Product not found.");
  const data: Prisma.ProductUpdateInput = { ...body };
  if (body.slug) data.slug = await uniqueSlug(body.slug, existing.id);
  if ("imageUrl" in req.body) data.imageUrl = body.imageUrl ?? null;
  const product = await prisma.product.update({ where: { id: existing.id }, data });
  void embedProducts([product.id]);
  res.json({ product });
});

// ---------- Pincodes ----------
const pincodeSchema = z.object({
  code: z.string().trim().regex(/^[1-9][0-9]{5}$/, "must be a 6-digit pincode"),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  active: z.boolean().optional(),
});

adminRouter.get("/pincodes", async (_req, res) => {
  const pincodes = await prisma.pincode.findMany({ orderBy: [{ city: "asc" }, { code: "asc" }] });
  res.json({ pincodes });
});

adminRouter.post("/pincodes", async (req, res) => {
  const body = pincodeSchema.parse(req.body);
  const exists = await prisma.pincode.findUnique({ where: { code: body.code } });
  if (exists) throw new HttpError(409, `${body.code} is already in the list.`);
  const pincode = await prisma.pincode.create({ data: body });
  res.status(201).json({ pincode });
});

adminRouter.patch("/pincodes/:id", async (req, res) => {
  const body = pincodeSchema.partial().parse(req.body);
  const pincode = await prisma.pincode.update({ where: { id: req.params.id }, data: body }).catch(() => {
    throw new HttpError(404, "Pincode not found.");
  });
  res.json({ pincode });
});

adminRouter.delete("/pincodes/:id", async (req, res) => {
  await prisma.pincode.delete({ where: { id: req.params.id } }).catch(() => {
    throw new HttpError(404, "Pincode not found.");
  });
  res.json({ ok: true });
});

// ---------- Orders ----------
const STATUSES = ["PENDING_PAYMENT", "PLACED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

adminRouter.get("/orders", async (req, res) => {
  const status = z.enum(STATUSES).optional().parse(req.query.status || undefined);
  const orders = await prisma.order.findMany({
    where: status ? { status } : { NOT: { status: "PENDING_PAYMENT" } },
    include: { items: true, returnRequest: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  res.json({ orders });
});

// Allowed moves: PLACED -> SHIPPED -> DELIVERED, and PLACED/SHIPPED -> CANCELLED.
const NEXT: Record<string, string[]> = { PLACED: ["SHIPPED", "CANCELLED"], SHIPPED: ["DELIVERED", "CANCELLED"] };

adminRouter.patch("/orders/:id", async (req, res) => {
  const { status } = z.object({ status: z.enum(["SHIPPED", "DELIVERED", "CANCELLED"]) }).parse(req.body);
  const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!order) throw new HttpError(404, "Order not found.");
  if (!NEXT[order.status]?.includes(status)) {
    throw new HttpError(400, `Can't change an order from ${order.status} to ${status}.`);
  }
  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        status,
        deliveredAt: status === "DELIVERED" ? new Date() : undefined,
        paymentStatus: status === "CANCELLED" ? "REFUNDED" : undefined,
      },
    });
    if (status === "CANCELLED") {
      for (const i of order.items) {
        await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
      }
    }
  });
  const fresh = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    include: { items: true, user: { select: { name: true, email: true } } },
  });
  res.json({ order: fresh });
});

// ---------- Returns ----------
adminRouter.get("/returns", async (_req, res) => {
  const returns = await prisma.returnRequest.findMany({
    include: { order: { include: { items: true, user: { select: { name: true, email: true } } } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
  res.json({ returns });
});

// Approve (stock goes back, payment marked refunded in test mode) or reject, with an optional note to the shopper.
adminRouter.patch("/returns/:id", async (req, res) => {
  const body = z.object({ status: z.enum(["APPROVED", "REJECTED"]), adminNote: z.string().trim().max(300).optional() }).parse(req.body);
  const rr = await prisma.returnRequest.findUnique({ where: { id: req.params.id }, include: { order: { include: { items: true } } } });
  if (!rr) throw new HttpError(404, "Return request not found.");
  if (rr.status !== "REQUESTED") throw new HttpError(400, "This return has already been decided.");
  await prisma.$transaction(async (tx) => {
    await tx.returnRequest.update({ where: { id: rr.id }, data: { status: body.status, adminNote: body.adminNote || null } });
    if (body.status === "APPROVED") {
      await tx.order.update({ where: { id: rr.orderId }, data: { paymentStatus: "REFUNDED" } });
      for (const i of rr.order.items) {
        await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
      }
    }
  });
  res.json({ ok: true });
});
