"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { Product, Room } from "@/lib/types";
import { ROOMS, roomLabel } from "@/lib/format";
import { ProductCard } from "./ProductCard";
import { Button, EmptyState, Input, Select } from "./ui";

type Facets = { categories: string[]; materials: string[]; minPrice: number; maxPrice: number };

export function Catalogue({ fixedRoom, fixedCollection }: { fixedRoom?: Room; fixedCollection?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [facets, setFacets] = useState<Facets | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState(params.get("q") ?? "");

  const query = useMemo(() => {
    const p = new URLSearchParams(params.toString());
    if (fixedRoom) p.set("room", fixedRoom);
    if (fixedCollection) p.set("collection", fixedCollection);
    return p.toString();
  }, [params, fixedRoom, fixedCollection]);

  useEffect(() => {
    setQ(params.get("q") ?? "");
  }, [params]);

  useEffect(() => {
    setProducts(null);
    api<{ products: Product[] }>(`/products?${query}`)
      .then((d) => setProducts(d.products))
      .catch((e) => setError(e.message));
  }, [query]);

  useEffect(() => {
    api<Facets>("/products/facets").then(setFacets).catch(() => {});
  }, []);

  function setParam(key: string, value: string) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    router.replace(`${pathname}?${p.toString()}`, { scroll: false });
  }

  const hasFilters = ["q", "room", "category", "material", "minPrice", "maxPrice"].some((k) => params.get(k));

  return (
    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
      <aside className="space-y-4 md:sticky md:top-24 md:self-start">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParam("q", q.trim());
          }}
        >
          <label className="mb-1 block text-sm font-medium">Search</label>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, wood, type…" aria-label="Search" />
        </form>
        {!fixedRoom && (
          <div>
            <label className="mb-1 block text-sm font-medium">Room</label>
            <Select value={params.get("room") ?? ""} onChange={(e) => setParam("room", e.target.value)}>
              <option value="">All rooms</option>
              {ROOMS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </Select>
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium">Category</label>
          <Select value={params.get("category") ?? ""} onChange={(e) => setParam("category", e.target.value)}>
            <option value="">All categories</option>
            {facets?.categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Material</label>
          <Select value={params.get("material") ?? ""} onChange={(e) => setParam("material", e.target.value)}>
            <option value="">All materials</option>
            {facets?.materials.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Price (₹)</label>
          <div className="flex gap-2">
            <Input
              type="number"
              min={0}
              placeholder="Min"
              defaultValue={params.get("minPrice") ?? ""}
              onBlur={(e) => setParam("minPrice", e.target.value)}
              aria-label="Minimum price"
            />
            <Input
              type="number"
              min={0}
              placeholder="Max"
              defaultValue={params.get("maxPrice") ?? ""}
              onBlur={(e) => setParam("maxPrice", e.target.value)}
              aria-label="Maximum price"
            />
          </div>
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => router.replace(pathname)}>
            Clear filters
          </Button>
        )}
      </aside>

      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm text-muted">
            {products ? `${products.length} product${products.length === 1 ? "" : "s"}` : "Loading…"}
            {params.get("q") && <> for “{params.get("q")}”</>}
            {fixedRoom && <> in {roomLabel(fixedRoom)}</>}
          </p>
          <Select className="max-w-48" value={params.get("sort") ?? "newest"} onChange={(e) => setParam("sort", e.target.value)} aria-label="Sort">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="name">Name A–Z</option>
          </Select>
        </div>
        {error && <p className="text-danger">{error}</p>}
        {products && products.length === 0 ? (
          <EmptyState
            title="No furniture matches that"
            text="Try a different word or clear the filters."
            action={<Button variant="secondary" onClick={() => router.replace(pathname)}>Clear filters</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3">
            {products
              ? products.map((p) => <ProductCard key={p.id} product={p} />)
              : Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-surface-alt" />)}
          </div>
        )}
      </section>
    </div>
  );
}
