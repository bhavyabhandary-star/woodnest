"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { Card, PageTitle } from "@/components/ui";

type Stats = {
  productCount: number; activePincodes: number; ordersToday: number; revenueToday: number;
  orders7d: number; revenue7d: number; pendingShip: number; assemblyShare: number;
  lowStock: { id: string; name: string; stock: number }[];
  openReturns: number;
};

export default function AdminDashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Stats>("/admin/stats").then(setS).catch((e) => setError(e.message));
  }, []);
  if (error) return <p className="text-danger">{error}</p>;
  if (!s) return <div className="h-40 animate-pulse rounded-xl bg-surface-alt" />;
  const cards = [
    { label: "Orders today", value: s.ordersToday },
    { label: "Revenue today", value: formatPrice(s.revenueToday) },
    { label: "Orders, last 7 days", value: s.orders7d },
    { label: "Revenue, last 7 days", value: formatPrice(s.revenue7d) },
    { label: "Waiting to ship", value: s.pendingShip, href: "/admin/orders?status=PLACED" },
    { label: "Open return requests", value: s.openReturns, href: "/admin/returns" },
    { label: "Order lines with assembly", value: `${s.assemblyShare}%` },
    { label: "Active products", value: s.productCount, href: "/admin/products" },
    { label: "Serviceable pincodes", value: s.activePincodes, href: "/admin/pincodes" },
  ];
  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const inner = (
            <Card className="h-full p-4">
              <p className="text-xs text-muted">{c.label}</p>
              <p className="mt-1 font-display text-2xl tabular-nums">{c.value}</p>
            </Card>
          );
          return c.href ? <Link key={c.label} href={c.href} className="hover:opacity-80">{inner}</Link> : <div key={c.label}>{inner}</div>;
        })}
      </div>
      {s.lowStock.length > 0 && (
        <Card className="mt-6 p-5">
          <p className="font-medium">Low stock (3 or fewer)</p>
          <ul className="mt-2 space-y-1 text-sm">
            {s.lowStock.map((p) => (
              <li key={p.id} className="flex justify-between">
                <Link href={`/admin/products/${p.id}`} className="text-primary hover:underline">{p.name}</Link>
                <span className={p.stock === 0 ? "text-danger" : "text-warning"}>{p.stock} left</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
