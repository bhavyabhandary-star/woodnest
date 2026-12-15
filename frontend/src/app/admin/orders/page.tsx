"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatDate, formatPrice, formatShortDate } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { Button, EmptyState, PageTitle, Select, StatusBadge } from "@/components/ui";

const NEXT: Record<string, { status: string; label: string }[]> = {
  PLACED: [{ status: "SHIPPED", label: "Mark shipped" }, { status: "CANCELLED", label: "Cancel" }],
  SHIPPED: [{ status: "DELIVERED", label: "Mark delivered" }, { status: "CANCELLED", label: "Cancel" }],
};

function AdminOrdersInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { toast } = useAuth();
  const status = params.get("status") ?? "";
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ orders: Order[] }>(`/admin/orders${status ? `?status=${status}` : ""}`).then((d) => setOrders(d.orders)).catch((e) => toast(e.message, "error"));
  }, [status, toast]);
  useEffect(() => {
    load();
  }, [load]);

  async function move(o: Order, next: string) {
    setBusy(o.id);
    try {
      await api(`/admin/orders/${o.id}`, { method: "PATCH", body: { status: next } });
      toast(`${o.orderNumber} is now ${next.toLowerCase()}`);
      load();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <PageTitle sub="Every paid order from every shopper">Orders</PageTitle>
        <Select className="max-w-48" value={status} onChange={(e) => router.replace(`/admin/orders${e.target.value ? `?status=${e.target.value}` : ""}`)} aria-label="Filter by status">
          <option value="">All paid orders</option>
          <option value="PLACED">Placed</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
      </div>
      {!orders ? (
        <div className="h-40 animate-pulse rounded-xl bg-surface-alt" />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders here yet" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="bg-surface-alt text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Items</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Delivery</th><th className="px-4 py-3">Status</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className={busy === o.id ? "opacity-50" : ""}>
                  <td className="px-4 py-3"><p className="font-mono text-xs">{o.orderNumber}</p><p className="text-xs text-muted">{formatDate(o.createdAt)}</p></td>
                  <td className="px-4 py-3"><p>{o.user?.name}</p><p className="text-xs text-muted">{o.city} {o.pincode}</p></td>
                  <td className="px-4 py-3 text-xs">{o.items.map((i) => `${i.productName} ×${i.quantity}${i.assembly ? " (+asm)" : ""}`).join(", ")}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3 text-xs">{formatShortDate(o.expectedDeliveryFrom)} – {formatShortDate(o.expectedDeliveryTo)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right">
                    {NEXT[o.status]?.map((n) => (
                      <Button key={n.status} size="sm" variant={n.status === "CANCELLED" ? "ghost" : "secondary"} disabled={!!busy} onClick={() => move(o, n.status)}>{n.label}</Button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function AdminOrders() {
  return (
    <Suspense>
      <AdminOrdersInner />
    </Suspense>
  );
}
