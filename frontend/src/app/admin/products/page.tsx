"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { formatPrice, roomLabel } from "@/lib/format";
import { Badge, Input, PageTitle, buttonClass } from "@/components/ui";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const t = setTimeout(() => {
      api<{ products: Product[] }>(`/admin/products?q=${encodeURIComponent(q)}`).then((d) => setProducts(d.products)).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <PageTitle sub={products ? `${products.length} products` : undefined}>Products</PageTitle>
        <Link href="/admin/products/new" className={buttonClass()}>+ Add product</Link>
      </div>
      <Input placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} className="mb-4 max-w-xs" aria-label="Search products" />
      {error && <p className="text-danger">{error}</p>}
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="bg-surface-alt text-left text-xs uppercase tracking-wide text-muted">
            <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Room</th><th className="px-4 py-3">Size (cm)</th><th className="px-4 py-3 text-right">Price</th><th className="px-4 py-3 text-right">Stock</th><th className="px-4 py-3">Status</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products?.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3"><p className="font-medium">{p.name}</p><p className="text-xs text-muted">{p.category} · {p.material}</p></td>
                <td className="px-4 py-3">{roomLabel(p.room)}</td>
                <td className="px-4 py-3 tabular-nums">{p.lengthCm}×{p.widthCm}×{p.heightCm}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatPrice(p.price)}</td>
                <td className={`px-4 py-3 text-right tabular-nums ${p.stock <= 3 ? "text-warning" : ""}`}>{p.stock}</td>
                <td className="px-4 py-3">{p.isActive ? <Badge tone="success">Live</Badge> : <Badge>Hidden</Badge>}</td>
                <td className="px-4 py-3 text-right"><Link href={`/admin/products/${p.id}`} className="text-primary hover:underline">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
