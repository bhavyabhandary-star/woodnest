import Stripe from "stripe";
import type { Order, OrderItem } from "@prisma/client";
import { ASSEMBLY_FEE_PER_UNIT } from "./rules.js";

// Payment is either Stripe Checkout in TEST mode, or a simulated payment.
// Live Stripe keys are refused, so no real money can ever be taken.

export type ProviderName = "STRIPE" | "SIMULATED";

let stripeClient: Stripe | null = null;

export function activeProvider(): ProviderName {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  return key.startsWith("sk_test_") ? "STRIPE" : "SIMULATED";
}

function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  if (!key.startsWith("sk_test_")) throw new Error("Only Stripe test keys are allowed");
  stripeClient ??= new Stripe(key);
  return stripeClient;
}

function frontendUrl() {
  return (process.env.FRONTEND_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

// Creates a Stripe Checkout page for an order. Amounts come from the saved order, in paise.
export async function createStripeSession(order: Order & { items: OrderItem[] }, email: string) {
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((i) => ({
    quantity: i.quantity,
    price_data: { currency: "inr", unit_amount: i.unitPrice * 100, product_data: { name: i.productName } },
  }));
  const assemblyQty = order.items.filter((i) => i.assembly).reduce((n, i) => n + i.quantity, 0);
  if (assemblyQty > 0) {
    lineItems.push({
      quantity: assemblyQty,
      price_data: { currency: "inr", unit_amount: ASSEMBLY_FEE_PER_UNIT * 100, product_data: { name: "Assembly service" } },
    });
  }
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    customer_email: email,
    client_reference_id: order.id,
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
    success_url: `${frontendUrl()}/orders/${order.id}?placed=1`,
    cancel_url: `${frontendUrl()}/checkout?cancelled=${order.id}`,
  });
  return { id: session.id, url: session.url! };
}

// Asks Stripe directly whether this session was paid. The browser's word is never enough.
export async function isStripeSessionPaid(sessionId: string, orderId: string) {
  const session = await stripe().checkout.sessions.retrieve(sessionId);
  return session.payment_status === "paid" && session.metadata?.orderId === orderId;
}
