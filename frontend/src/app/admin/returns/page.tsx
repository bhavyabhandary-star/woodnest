"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { Badge, Button, Card, EmptyState, Input, PageTitle } from "@/components/ui";

type Ret = {
  id: string;
  reason: string;
  status: "REQUESTED" | "APPROVED" | "REJECTED";
  adminNote: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string; total: number; deliveredAt: string | null; user: { name: string; email: string }; items: { id: string; productName: string; quantity: number }[] };
};

function ReturnsInner() {
  const { toast } = useAuth();
  const [rows, setRows] = useState<Ret[] | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");

  const load = () => api<{ returns: Ret[] }>("/admin/returns").then((r) => setRows(r.returns)).catch(() => setRows([]));
  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, status: "APPROVED" | "REJECTED") {
    setBusy(id);
    try {
      await api(`/admin/returns/${id}`, { method: "PATCH", body: { status, adminNote: notes[id] || undefined } });
      toast(status === "APPROVED" ? "Return approved, refund marked and stock restored" : "Return rejected");
      await load();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy("");
    }
  }

  if (!rows) return <div className="h-40 animate-pulse rounded-xl bg-surface-alt" />;
  return (
    <>
      <PageTitle sub="Shoppers can ask for a return within 30 days of delivery.">Returns</PageTitle>
      {rows.length === 0 ? (
        <EmptyState title="No return requests" />
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <Card key={r.id} className="space-y-3 p-5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p><span className="font-mono">{r.order.orderNumber}</span> · {r.order.user.name} · {formatPrice(r.order.total)}</p>
                <Badge tone={r.status === "REQUESTED" ? "warning" : r.status === "APPROVED" ? "success" : "danger"}>{r.status.toLowerCase()}</Badge>
              </div>
              <p className="text-muted">
                {r.order.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")} · delivered {r.order.deliveredAt ? formatDate(r.order.deliveredAt) : "–"} · requested {formatDate(r.createdAt)}
              </p>
              <p><span className="font-medium">Reason:</span> {r.reason}</p>
              {r.status === "REQUESTED" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Input className="max-w-sm" placeholder="Note to the shopper (optional)" value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
                  <Button size="sm" onClick={() => decide(r.id, "APPROVED")} disabled={busy === r.id}>Approve and refund</Button>
                  <Button size="sm" variant="danger" onClick={() => decide(r.id, "REJECTED")} disabled={busy === r.id}>Reject</Button>
                </div>
              ) : (
                r.adminNote && <p className="text-muted">Note: {r.adminNote}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export default function AdminReturnsPage() {
  return <ReturnsInner />;
}
