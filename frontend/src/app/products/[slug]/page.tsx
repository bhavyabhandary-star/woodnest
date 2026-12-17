"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Cart, Product } from "@/lib/types";
import { dims, formatPrice, roomLabel, ROOMS } from "@/lib/format";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductCard } from "@/components/ProductCard";
import { PincodeChecker } from "@/components/PincodeChecker";
import { CollectionChips } from "@/components/CollectionChips";
import { useAuth } from "@/components/AuthProvider";
import { Reviews } from "@/components/Reviews";
import { WishlistButton } from "@/components/WishlistButton";
import { modelKind } from "@/components/room3d/materials";
import { flyToCart } from "@/lib/flyToCart";
import { productPhotos } from "@/components/ProductImage";
import { Badge, Button, EmptyState, buttonClass } from "@/components/ui";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, setCartCount, toast } = useAuth();
  const [data, setData] = useState<{ product: Product; related: Product[]; collections?: string[] } | null>(null);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [assembly, setAssembly] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api<{ product: Product; related: Product[]; collections?: string[] }>(`/products/${slug}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [slug]);

  if (error) {
    return <EmptyState title="We couldn't find that product" text={error} action={<Link href="/products" className={buttonClass()}>Browse furniture</Link>} />;
  }
  if (!data) return <div className="h-96 animate-pulse rounded-xl bg-surface-alt" />;

  const { product: p, related, collections = [] } = data;
  const out = p.stock < 1;
  const maxQty = Math.min(p.stock, 10);
  const lineTotal = p.price * qty + (assembly ? 499 * qty : 0);
  const roomSlug = ROOMS.find((r) => r.value === p.room)?.slug;

  async function addToCart() {
    if (!user) {
      router.push(`/login?next=/products/${slug}`);
      return;
    }
    setAdding(true);
    try {
      const cart = await api<Cart>("/cart", { method: "POST", body: { productId: p.id, quantity: qty, assembly } });
      flyToCart(document.querySelector("[data-fly-source]"), productPhotos(p.slug)[0] ?? p.imageUrl ?? null, `+ ${formatPrice(lineTotal)}`);
      window.setTimeout(() => setCartCount(cart.count), 850);
      toast(`Added ${p.name} to your cart`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) router.push(`/login?next=/products/${slug}`);
      else toast((e as Error).message, "error");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-12">
      <nav className="text-sm text-muted">
        <Link href="/products" className="hover:text-primary">Shop</Link> /{" "}
        <Link href={`/rooms/${roomSlug}`} className="hover:text-primary">{roomLabel(p.room)}</Link> / {p.name}
      </nav>
      <div className="grid gap-10 md:grid-cols-2">
        <ProductGallery product={p} />
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="sage">{roomLabel(p.room)}</Badge>
              <span className="text-sm text-muted">{p.category}</span>
            </div>
            <div className="mt-2 flex items-start justify-between gap-3">
              <h1 className="font-display text-3xl md:text-4xl">{p.name}</h1>
              <WishlistButton productId={p.id} withLabel />
            </div>
            {collections.length > 0 && (
              <div className="mt-2">
                <CollectionChips only={collections} label="Part of" />
              </div>
            )}
            <div className="mt-3 flex items-center gap-3">
              <span className="text-2xl font-semibold tabular-nums">{formatPrice(p.price)}</span>
              {out ? <Badge tone="danger">Out of stock</Badge> : p.stock <= 3 ? <Badge tone="warning">Only {p.stock} left</Badge> : <Badge tone="success">In stock</Badge>}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 rounded-xl border border-line bg-surface p-4 text-sm">
            <div><dt className="text-muted">Length</dt><dd className="font-medium">{p.lengthCm} cm</dd></div>
            <div><dt className="text-muted">Width</dt><dd className="font-medium">{p.widthCm} cm</dd></div>
            <div><dt className="text-muted">Height</dt><dd className="font-medium">{p.heightCm} cm</dd></div>
            <div className="col-span-3 grid grid-cols-2 gap-3 border-t border-line pt-3">
              <div><dt className="text-muted">Material</dt><dd className="font-medium">{p.material}</dd></div>
              <div><dt className="text-muted">Finish</dt><dd className="font-medium">{p.finish}</dd></div>
            </div>
          </dl>

          <div className="rounded-xl border border-line bg-surface p-4">
            <PincodeChecker />
          </div>

          <div className="space-y-4 rounded-xl border border-line bg-surface p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={assembly} onChange={(e) => setAssembly(e.target.checked)} className="mt-1 h-4 w-4 accent-[--primary]" />
              <span className="text-sm">
                <span className="font-medium">Add assembly</span> <span className="text-muted">+ ₹499 per unit. Our team assembles it at your home on delivery.</span>
              </span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-line">
                <button className="px-3 py-2 disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">−</button>
                <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
                <button className="px-3 py-2 disabled:opacity-40" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="Increase quantity">+</button>
              </div>
              <Button size="lg" onClick={addToCart} loading={adding} disabled={out}>
                {out ? "Out of stock" : `Add to cart · ${formatPrice(lineTotal)}`}
              </Button>
            </div>
            {p.room === "LIVING" && modelKind(p.category) && (
              <Link href={`/design-room?add=${p.slug}`} className={buttonClass("secondary", "sm")}>See it in a 3D room</Link>
            )}
            <p className="text-xs text-muted">Delivery in 5 to 10 days. Orders to pincodes we don&apos;t serve are blocked at checkout. 30-day easy returns.</p>
          </div>

          <div>
            <h2 className="mb-2 font-medium">About this piece</h2>
            <p className="text-sm leading-relaxed text-muted">{p.description}</p>
            <p className="mt-2 text-xs text-muted">Overall size: {dims(p)}</p>
          </div>
        </div>
      </div>

      <Reviews slug={p.slug} />

      {related.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-2xl">More for the {roomLabel(p.room).toLowerCase()}</h2>
          <div className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
