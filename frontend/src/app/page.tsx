"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ROOMS } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import { buttonClass } from "@/components/ui";
import { PincodeChecker } from "@/components/PincodeChecker";
import { Reveal } from "@/components/Reveal";

export default function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ products: Product[] }>("/products?sort=newest")
      .then((d) => setProducts(d.products.slice(0, 8)))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-20">
      <section className="wn-frame relative grid items-center gap-10 overflow-hidden rounded-3xl bg-[radial-gradient(800px_400px_at_90%_0%,rgb(207_166_78/0.16),transparent_60%),linear-gradient(160deg,#4a3022,#2a1a11)] px-6 py-14 md:grid-cols-[1.25fr_1fr] md:px-14 md:py-20">
        <div>
          <p className="wn-eyebrow">Solid wood · Delivered in 5 to 10 days</p>
          <h1 className="mt-5 font-display text-5xl md:text-7xl">Furniture that fits <em className="wn-gold-text wn-sheen font-display italic">your room</em>, and your pincode.</h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            Every piece lists its exact size in centimetres, its wood and finish. Check delivery before you buy, and add assembly for ₹499 an item.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products" className={buttonClass("primary", "lg")}>Shop all furniture</Link>
            <Link href="/rooms/living" className={buttonClass("secondary", "lg")}>Shop by room</Link>
          </div>
        </div>
        <div className="rounded-2xl border border-primary/30 bg-bg/60 p-6 shadow-card backdrop-blur-sm">
          <PincodeChecker />
          <p className="mt-4 text-xs text-muted">We deliver across Bengaluru, Mumbai, Pune, Delhi NCR, Hyderabad, Chennai, Kolkata and Ahmedabad.</p>
        </div>
      </section>

      <section>
        <div className="mb-8 text-center">
          <p className="wn-eyebrow">The rooms</p>
          <h2 className="mt-3 font-display text-4xl">Shop by room</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {ROOMS.map((r, i) => (
            <Reveal key={r.value} delay={i * 0.08}>
            <Link href={`/rooms/${r.slug}`} className="group block h-full rounded-2xl border border-line bg-surface p-6 shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-primary/60">
              <p className="font-display text-sm italic text-primary">{["I", "II", "III", "IV", "V", "VI"][i]}</p>
              <p className="mt-2 font-display text-2xl transition-colors group-hover:text-primary">{r.label}</p>
              <p className="mt-1 text-sm text-muted">{r.blurb}</p>
            </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="wn-eyebrow">Just arrived</p>
            <h2 className="mt-3 font-display text-4xl">New in the store</h2>
          </div>
          <Link href="/products" className="whitespace-nowrap text-sm uppercase tracking-[0.2em] text-primary hover:text-primary-hover">See all →</Link>
        </div>
        {error && <p className="text-danger">{error}</p>}
        <div className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products
            ? products.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 0.07}>
                  <ProductCard product={p} />
                </Reveal>
              ))
            : Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-surface-alt" />)}
        </div>
      </section>
    </div>
  );
}
