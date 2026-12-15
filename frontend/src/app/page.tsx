"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ROOMS } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import { buttonClass } from "@/components/ui";
import { PincodeChecker } from "@/components/PincodeChecker";

export default function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ products: Product[] }>("/products?sort=newest")
      .then((d) => setProducts(d.products.slice(0, 8)))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 rounded-2xl bg-surface-alt px-6 py-12 md:grid-cols-2 md:px-12">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-sage">Solid wood · Delivered in 5 to 10 days</p>
          <h1 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Furniture that fits your room, and your pincode.</h1>
          <p className="mt-4 max-w-md text-muted">
            Every piece lists its exact size in centimetres, its wood and finish. Check delivery before you buy, and add assembly for ₹499 an item.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/products" className={buttonClass("primary", "lg")}>Shop all furniture</Link>
            <Link href="/rooms/living" className={buttonClass("secondary", "lg")}>Shop by room</Link>
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
          <PincodeChecker />
          <p className="mt-4 text-xs text-muted">We deliver across Bengaluru, Mumbai, Pune, Delhi NCR, Hyderabad, Chennai, Kolkata and Ahmedabad.</p>
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl">Shop by room</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {ROOMS.map((r) => (
            <Link key={r.value} href={`/rooms/${r.slug}`} className="rounded-xl border border-line bg-surface p-5 shadow-card hover:border-accent">
              <p className="font-display text-lg">{r.label}</p>
              <p className="mt-1 text-sm text-muted">{r.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl">New in the store</h2>
          <Link href="/products" className="text-sm text-primary hover:underline">See all →</Link>
        </div>
        {error && <p className="text-danger">{error}</p>}
        <div className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products
            ? products.map((p) => <ProductCard key={p.id} product={p} />)
            : Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-surface-alt" />)}
        </div>
      </section>
    </div>
  );
}
