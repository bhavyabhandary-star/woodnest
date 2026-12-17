import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { deliveryWindow, isValidPincodeFormat, priceCart, priceLine } from "../lib/rules.js";
import { activeProvider, createStripeSession, isStripeSessionPaid } from "../lib/payments.js";

export const ordersRouter = Router();
ordersRouter.use(requireAuth);

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number"),
  addressLine: z.string().trim().min(5, "Enter your address").max(200),
  city: z.string().trim().min(2, "Enter your city").max(60),
  pincode: z.string().trim(),
});

const orderInclude = {
  returnRequest: true,
  items: { include: { product: { select: { slug: true, imageUrl: true, category: true, room: true } } } },
} as const;

function makeOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `WN-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

async function findOwnOrder(id: string, userId: string) {
  const order = await prisma.order.findFirst({ where: { id, userId }, include: { items: true } });
  if (!order) throw new HttpError(404, "Order not found.");
  return order;
}

// Marks an order paid: reduces stock and removes the bought items from the cart, all in one transaction.
// Safe to call twice: the second call changes nothing.
async function finalizePaidOrder(orderId: string) {
  await prisma.$transaction(async (tx) => {
    const marked = await tx.order.updateMany({
      where: { id: orderId, paymentStatus: { not: "PAID" }, status: "PENDING_PAYMENT" },
      data: { paymentStatus: "PAID", status: "PLACED", paidAt: new Date() },
    });
    if (marked.count === 0) return; // already done
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
    for (const i of order.items) {
      await tx.product.update({ where: { id: i.productId }, data: { stock: { decrement: i.quantity } } });
    }
    await tx.cartItem.deleteMany({
      where: { userId: order.userId, productId: { in: order.items.map((i) => i.productId) } },
    });
  });
}

// POST /api/orders/checkout: checks everything on the server, saves the order as PENDING_PAYMENT,
// then hands back where to pay (Stripe test page, or the simulated payment).
ordersRouter.post("/checkout", async (req, res) => {
  const body = checkoutSchema.parse(req.body);
  const userId = req.user!.id;

  // 1. Pincode must be on the active serviceable list. Checked here, not only in the UI.
  if (!isValidPincodeFormat(body.pincode)) throw new HttpError(400, "Enter a valid 6-digit pincode.", "BAD_PINCODE");
  const pin = await prisma.pincode.findUnique({ where: { code: body.pincode } });
  if (!pin || !pin.active) {
    throw new HttpError(
      400,
      `We don't deliver to ${body.pincode} yet, so this order can't be placed. Try an address in one of the cities we serve.`,
      "PINCODE_NOT_SERVICEABLE",
    );
  }

  // 2. Cart must not be empty; everything must be in stock. Prices come from the database.
  const cart = await prisma.cartItem.findMany({ where: { userId }, include: { product: true } });
  if (cart.length === 0) throw new HttpError(400, "Your cart is empty.", "EMPTY_CART");
  for (const item of cart) {
    if (!item.product.isActive) throw new HttpError(400, `${item.product.name} is no longer available. Remove it to continue.`, "OUT_OF_STOCK");
    if (item.product.stock < item.quantity) {
      throw new HttpError(400, `Only ${item.product.stock} of ${item.product.name} left. Update your cart to continue.`, "OUT_OF_STOCK");
    }
  }
  const totals = priceCart(cart.map((i) => ({ price: i.product.price, quantity: i.quantity, assembly: i.assembly })));
  const window = deliveryWindow();
  const provider = activeProvider();

  // 3. Save the order and its items (prices copied at this moment).
  const order = await prisma.order.create({
    data: {
      orderNumber: makeOrderNumber(),
      userId,
      paymentProvider: provider,
      fullName: body.fullName,
      phone: body.phone,
      addressLine: body.addressLine,
      city: body.city,
      pincode: pin.code,
      subtotal: totals.subtotal,
      assemblyFee: totals.assemblyFee,
      total: totals.total,
      expectedDeliveryFrom: window.from,
      expectedDeliveryTo: window.to,
      items: {
        create: cart.map((i) => {
          const p = priceLine({ price: i.product.price, quantity: i.quantity, assembly: i.assembly });
          return {
            productId: i.productId,
            productName: i.product.name,
            unitPrice: i.product.price,
            quantity: i.quantity,
            assembly: i.assembly,
            assemblyFee: p.assemblyFee,
            lineTotal: p.lineTotal,
          };
        }),
      },
    },
    include: { items: true },
  });

  // 4. Payment step.
  if (provider === "STRIPE") {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const session = await createStripeSession(order, user.email);
    await prisma.order.update({ where: { id: order.id }, data: { paymentRef: session.id } });
    return res.status(201).json({ orderId: order.id, provider, redirectUrl: session.url, total: order.total });
  }
  res.status(201).json({ orderId: order.id, provider, total: order.total });
});

// POST /api/orders/:id/confirm: after Stripe sends the shopper back, ask Stripe if it was really paid.
ordersRouter.post("/:id/confirm", async (req, res) => {
  const order = await findOwnOrder(req.params.id, req.user!.id);
  if (order.paymentStatus !== "PAID") {
    if (order.paymentProvider !== "STRIPE" || !order.paymentRef) {
      throw new HttpError(400, "This order is waiting for payment.", "NOT_PAID");
    }
    const paid = await isStripeSessionPaid(order.paymentRef, order.id);
    if (!paid) throw new HttpError(402, "Stripe has not confirmed this payment yet.", "NOT_PAID");
    await finalizePaidOrder(order.id);
  }
  const fresh = await prisma.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
  res.json({ order: fresh });
});

// POST /api/orders/:id/simulate: the simulated payment (used when Stripe is not configured).
ordersRouter.post("/:id/simulate", async (req, res) => {
  const { outcome } = z.object({ outcome: z.enum(["success", "failure"]) }).parse(req.body);
  const order = await findOwnOrder(req.params.id, req.user!.id);
  if (order.paymentProvider !== "SIMULATED") throw new HttpError(400, "This order is paid with Stripe.");
  if (order.status !== "PENDING_PAYMENT") throw new HttpError(400, "This order is no longer waiting for payment.");
  if (outcome === "failure") {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED", status: "CANCELLED" } });
    throw new HttpError(402, "Payment failed (simulated). You were not charged and your cart is unchanged.", "PAYMENT_FAILED");
  }
  // Re-check stock just before taking the (simulated) payment.
  for (const i of order.items) {
    const p = await prisma.product.findUniqueOrThrow({ where: { id: i.productId } });
    if (p.stock < i.quantity) throw new HttpError(409, `${p.name} just sold out. Please update your cart.`, "OUT_OF_STOCK");
  }
  await prisma.order.update({ where: { id: order.id }, data: { paymentRef: `SIM-${randomBytes(4).toString("hex").toUpperCase()}` } });
  await finalizePaidOrder(order.id);
  const fresh = await prisma.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
  res.json({ order: fresh });
});

// POST /api/orders/:id/cancel: only before it ships. Stock goes back.
ordersRouter.post("/:id/cancel", async (req, res) => {
  const order = await findOwnOrder(req.params.id, req.user!.id);
  if (order.status !== "PLACED") throw new HttpError(400, "Only orders that haven't shipped yet can be cancelled.");
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: order.id }, data: { status: "CANCELLED", paymentStatus: "REFUNDED" } });
    for (const i of order.items) {
      await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
    }
  });
  const fresh = await prisma.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
  res.json({ order: fresh });
});

export const RETURN_WINDOW_DAYS = 30;

// POST /api/orders/:id/return: request a return within 30 days of delivery.
ordersRouter.post("/:id/return", async (req, res) => {
  const { reason } = z.object({ reason: z.string().trim().min(5, "Tell us briefly why").max(500) }).parse(req.body);
  const order = await prisma.order.findFirst({ where: { id: req.params.id, userId: req.user!.id }, include: { returnRequest: true } });
  if (!order) throw new HttpError(404, "Order not found.");
  if (order.status !== "DELIVERED" || !order.deliveredAt) throw new HttpError(400, "You can request a return once the order is delivered.");
  const days = (Date.now() - order.deliveredAt.getTime()) / 86_400_000;
  if (days > RETURN_WINDOW_DAYS) throw new HttpError(400, "The 30-day return window for this order has closed.");
  if (order.returnRequest) throw new HttpError(409, "A return has already been requested for this order.");
  await prisma.returnRequest.create({ data: { orderId: order.id, reason } });
  const fresh = await prisma.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
  res.status(201).json({ order: fresh });
});

// GET /api/orders: the logged-in shopper's own orders (unpaid attempts are hidden).
ordersRouter.get("/", async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.id, NOT: { status: "PENDING_PAYMENT" } },
    include: orderInclude,
    orderBy: { createdAt: "desc" },
  });
  res.json({ orders });
});

// GET /api/orders/:id: 404 if the order belongs to someone else (we don't reveal that it exists).
ordersRouter.get("/:id", async (req, res) => {
  const order = await prisma.order.findFirst({ where: { id: req.params.id, userId: req.user!.id }, include: orderInclude });
  if (!order) throw new HttpError(404, "Order not found.");
  res.json({ order });
});
