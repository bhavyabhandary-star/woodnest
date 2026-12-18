"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ROOMS } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import { buttonClass } from "@/components/ui";
import { PincodeChecker } from "@/components/PincodeChecker";
import { Reveal } from "@/components/Reveal";

// One of our own product photos per room, for the editorial room tiles.
const ROOM_PHOTO: Record<string, string> = {
  LIVING: "/products/saanjh-l-shaped-sofa.jpg",
  BEDROOM: "/products/rajmahal-carved-king-bed.jpg",
  DINING: "/products/utsav-6-seater-dining-table.jpg",
  STUDY: "/products/jadugar-arched-bookcase.jpg",
};

export default function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ products: Product[] }>("/products?sort=newest")
      .then((d) => setProducts(d.products.slice(0, 8)))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-24">
      {/* Full-bleed photo hero */}
      <section className="relative -mt-8 ml-[calc(50%-50vw)] w-screen overflow-hidden">
        <Image src="/products/maharani-velvet-sofa.jpg" alt="" fill priority sizes="100vw" className="wn-kenburns object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(30_18_11/0.92)_0%,rgb(30_18_11/0.75)_45%,rgb(30_18_11/0.25)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
        <div className="relative mx-auto grid min-h-[78svh] max-w-[1200px] items-center gap-10 px-4 py-20 md:grid-cols-[1.3fr_1fr] md:px-6">
          <div>
            <p className="wn-eyebrow">Solid wood · Delivered in 5 to 10 days</p>
            <h1 className="mt-6 font-display text-5xl md:text-7xl">
              Furniture that fits <em className="wn-gold-text wn-sheen italic">your room</em>, and your pincode.
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink/80">
              Every piece lists its exact size in centimetres, its wood and finish. Check delivery before you buy, and add assembly for ₹499 an item.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className={buttonClass("primary", "lg")}>Shop all furniture</Link>
              <Link href="/showroom" className={buttonClass("secondary", "lg")}>Visit the Showroom</Link>
            </div>
          </div>
          <div className="wn-frame rounded-2xl bg-bg/70 p-6 shadow-card backdrop-blur-md md:justify-self-end">
            <PincodeChecker />
            <p className="mt-4 text-xs text-muted">We deliver across Bengaluru, Mumbai, Pune, Delhi NCR, Hyderabad, Chennai, Kolkata and Ahmedabad.</p>
          </div>
        </div>
      </section>

      {/* Editorial room tiles */}
      <section>
        <Reveal className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="wn-eyebrow">The rooms</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Shop by room</h2>
          </div>
          <Link href="/collections" className="whitespace-nowrap text-sm uppercase tracking-[0.2em] text-primary hover:text-primary-hover">Collections →</Link>
        </Reveal>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {ROOMS.map((r, i) => (
            <Reveal key={r.value} delay={(i % 2) * 0.1}>
              <Link href={`/rooms/${r.slug}`} className="group relative block aspect-[16/11] overflow-hidden rounded-2xl border border-primary/20">
                <Image src={ROOM_PHOTO[r.value]} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgb(30_18_11/0.92)] via-[rgb(30_18_11/0.25)] to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <p className="font-display text-sm italic text-primary">{["I", "II", "III", "IV"][i]}</p>
                  <p className="mt-1 font-display text-3xl md:text-4xl">{r.label}</p>
                  <p className="mt-1 text-sm text-ink/75">{r.blurb}</p>
                  <span className="mt-4 inline-block border-b border-primary/60 pb-0.5 text-xs uppercase tracking-[0.25em] text-primary transition-colors group-hover:border-primary-hover group-hover:text-primary-hover">
                    Shop now
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Promise strip */}
      <Reveal>
        <section className="grid gap-px overflow-hidden rounded-2xl border border-primary/25 bg-primary/20 sm:grid-cols-3">
          {[
            ["Made to measure your space", "Length, width and height in centimetres on every piece."],
            ["Delivered in 5 to 10 days", "Check your pincode before you add to cart."],
            ["Assembled for ₹499", "Add professional assembly to any item at checkout."],
          ].map(([t, d]) => (
            <div key={t} className="bg-surface px-6 py-8 text-center">
              <p className="font-display text-2xl text-primary">{t}</p>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </div>
          ))}
        </section>
      </Reveal>

      <section>
        <Reveal className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="wn-eyebrow">Just arrived</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">New in</h2>
          </div>
          <Link href="/products" className="whitespace-nowrap text-sm uppercase tracking-[0.2em] text-primary hover:text-primary-hover">See all →</Link>
        </Reveal>
        {error && <p className="text-danger">{error}</p>}
        <div className="grid grid-cols-1 gap-6 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
