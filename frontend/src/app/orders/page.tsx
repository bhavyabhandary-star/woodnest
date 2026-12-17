"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatDate, formatPrice, formatShortDate } from "@/lib/format";
import { EmptyState, PageTitle, StatusBadge, buttonClass } from "@/components/ui";
import { MiniTracker } from "@/components/DeliveryTracker";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ orders: Order[] }>("/orders")
      .then((d) => setOrders(d.orders))
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace("/login?next=/orders");
        else setError(e.message);
      });
  }, [router]);

  if (error) return <EmptyState title="Couldn't load your orders" text={error} />;
  if (!orders) return <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />;

  return (
    <>
      <PageTitle>My orders</PageTitle>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" text="When you place an order it will show up here." action={<Link href="/products" className={buttonClass()}>Start shopping</Link>} />
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="block rounded-xl border border-line bg-surface p-5 shadow-card hover:border-accent">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm">{o.orderNumber}</p>
                    <p className="text-xs text-muted">Placed {formatDate(o.createdAt)}</p>
                  </div>
                  <StatusBadge status={o.status} />
                  <p className="font-semibold tabular-nums">{formatPrice(o.total)}</p>
                </div>
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-muted">
                  <span>{o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}</span>
                  {o.status !== "CANCELLED" && (
                    <span>Delivery {formatShortDate(o.expectedDeliveryFrom)} – {formatShortDate(o.expectedDeliveryTo)}</span>
                  )}
                </div>
                {o.status !== "CANCELLED" && o.status !== "PENDING_PAYMENT" && <MiniTracker order={o} />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
