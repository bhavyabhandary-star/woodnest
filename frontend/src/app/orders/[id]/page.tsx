"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { ProductImage } from "@/components/ProductImage";
import { Alert, Button, Card, EmptyState, StatusBadge, buttonClass } from "@/components/ui";

const STEPS = ["PLACED", "SHIPPED", "DELIVERED"] as const;

function OrderInner() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { refresh, toast } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [returning, setReturning] = useState(false);
  const placed = params.get("placed") === "1";

  useEffect(() => {
    (async () => {
      try {
        let { order } = await api<{ order: Order }>(`/orders/${id}`);
        // Back from Stripe: ask our server to check with Stripe that it was really paid.
        if (order.paymentStatus === "PENDING" && order.paymentProvider === "STRIPE") {
          setConfirming(true);
          for (let attempt = 0; attempt < 5; attempt++) {
            try {
              ({ order } = await api<{ order: Order }>(`/orders/${id}/confirm`, { method: "POST" }));
              break;
            } catch {
              await new Promise((r) => setTimeout(r, 1500));
            }
          }
          setConfirming(false);
          refresh();
        }
        setOrder(order);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) router.replace(`/login?next=/orders/${id}`);
        else setError((e as Error).message);
      }
    })();
  }, [id, router, refresh]);

  async function cancel() {
    if (!order || !confirm("Cancel this order? You will get a full refund (test mode).")) return;
    setCancelling(true);
    try {
      const r = await api<{ order: Order }>(`/orders/${order.id}/cancel`, { method: "POST" });
      setOrder(r.order);
      toast("Order cancelled");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setCancelling(false);
    }
  }

  async function requestReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;
    setReturning(true);
    try {
      const r = await api<{ order: Order }>(`/orders/${order.id}/return`, { method: "POST", body: { reason } });
      setOrder(r.order);
      setReturnOpen(false);
      toast("Return requested. We'll get back to you soon.");
    } catch (err) {
      toast((err as Error).message, "error");
    } finally {
      setReturning(false);
    }
  }

  if (error) return <EmptyState title="Order not found" text="It may not exist, or it belongs to another account." action={<Link href="/orders" className={buttonClass()}>My orders</Link>} />;
  if (!order) return <div className="h-64 animate-pulse rounded-xl bg-surface-alt">{confirming && <p className="p-6 text-sm">Confirming your payment with Stripe…</p>}</div>;

  const returnDeadline = order.deliveredAt ? new Date(new Date(order.deliveredAt).getTime() + 30 * 86_400_000).toISOString() : null;
  const returnable = order.status === "DELIVERED" && !!returnDeadline && new Date(returnDeadline) > new Date();
  const stepIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="space-y-6">
      {placed && order.paymentStatus === "PAID" && (
        <Alert tone="success">
          <strong>Thank you! Your order is placed.</strong> Payment reference {order.paymentRef} ({order.paymentProvider === "STRIPE" ? "Stripe test mode" : "simulated"}). No real money was charged.
        </Alert>
      )}
      {order.paymentStatus === "PENDING" && <Alert tone="warning">We haven&apos;t received confirmation of this payment yet. Refresh in a moment.</Alert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Order</p>
          <h1 className="font-mono text-2xl">{order.orderNumber}</h1>
          <p className="text-sm text-muted">Placed {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {order.status !== "CANCELLED" && order.status !== "PENDING_PAYMENT" && (
        <Card className="p-5">
          <p className="text-sm text-muted">Expected delivery</p>
          <p className="font-display text-2xl">
            {formatDate(order.expectedDeliveryFrom)} – {formatDate(order.expectedDeliveryTo)}
          </p>
          <ol className="mt-5 grid grid-cols-3 gap-2 text-xs">
            {STEPS.map((s, i) => (
              <li key={s} className="flex flex-col gap-2">
                <span className={`h-1.5 rounded-full ${i <= stepIndex ? "bg-primary" : "bg-line"}`} />
                <span className={i <= stepIndex ? "font-medium" : "text-muted"}>{s.charAt(0) + s.slice(1).toLowerCase()}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="divide-y divide-line">
          {order.items.map((i) => (
            <div key={i.id} className="flex gap-4 p-4">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-md bg-surface-alt">
                <ProductImage product={{ slug: i.product?.slug, name: i.productName, category: i.product?.category ?? "", finish: "", imageUrl: i.product?.imageUrl ?? null }} />
              </div>
              <div className="flex-1 text-sm">
                {i.product ? <Link href={`/products/${i.product.slug}`} className="font-medium hover:text-primary">{i.productName}</Link> : <span className="font-medium">{i.productName}</span>}
                <p className="text-muted">{formatPrice(i.unitPrice)} × {i.quantity}{i.assembly ? ` + assembly ${formatPrice(i.assemblyFee)}` : ""}</p>
              </div>
              <p className="text-sm font-semibold tabular-nums">{formatPrice(i.lineTotal)}</p>
            </div>
          ))}
        </Card>
        <div className="space-y-4">
          <Card className="p-5 text-sm">
            <dl className="space-y-2">
              <div className="flex justify-between"><dt className="text-muted">Items</dt><dd className="tabular-nums">{formatPrice(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Assembly</dt><dd className="tabular-nums">{formatPrice(order.assemblyFee)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(order.total)}</dd></div>
            </dl>
          </Card>
          <Card className="p-5 text-sm">
            <p className="font-medium">Delivering to</p>
            <p className="mt-1 text-muted">{order.fullName}<br />{order.addressLine}<br />{order.city} {order.pincode}<br />{order.phone}</p>
          </Card>
          {order.status === "PLACED" && (
            <Button variant="danger" className="w-full" onClick={cancel} loading={cancelling}>Cancel order</Button>
          )}
          {order.returnRequest ? (
            <Card className="p-5 text-sm">
              <p className="font-medium">Return {order.returnRequest.status === "REQUESTED" ? "requested" : order.returnRequest.status === "APPROVED" ? "approved" : "not approved"}</p>
              <p className="mt-1 text-muted">Reason: {order.returnRequest.reason}</p>
              {order.returnRequest.status === "APPROVED" && <p className="mt-1 text-success">Refund issued (test mode). We will collect the item.</p>}
              {order.returnRequest.adminNote && <p className="mt-1 text-muted">Note from WoodNest: {order.returnRequest.adminNote}</p>}
            </Card>
          ) : returnable ? (
            returnOpen ? (
              <Card className="p-5">
                <form onSubmit={requestReturn} className="space-y-3 text-sm">
                  <p className="font-medium">Request a return</p>
                  <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} placeholder="Tell us briefly what's wrong" className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none" />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" loading={returning}>Send request</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setReturnOpen(false)}>Close</Button>
                  </div>
                </form>
              </Card>
            ) : (
              <Button variant="secondary" className="w-full" onClick={() => setReturnOpen(true)}>Request a return</Button>
            )
          ) : null}
          <p className="text-xs text-muted">{returnable ? `You can return this order until ${formatDate(returnDeadline!)}.` : "30-day returns: once delivered, you can request a return within 30 days."}</p>
        </div>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense>
      <OrderInner />
    </Suspense>
  );
}
