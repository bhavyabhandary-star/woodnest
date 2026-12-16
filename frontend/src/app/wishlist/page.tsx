"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Cart, Product } from "@/lib/types";
import { dims, formatPrice } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { ProductImage } from "@/components/ProductImage";
import { Button, Card, EmptyState, PageTitle, buttonClass } from "@/components/ui";

type Item = { id: string; productId: string; product: Product };

export default function WishlistPage() {
  const { setCartCount, setWishlist, toast } = useAuth();
  const [items, setItems] = useState<Item[] | null>(null);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api<{ items: Item[] }>("/wishlist").then((r) => setItems(r.items)).catch(() => setItems([]));
  }, []);

  function sync(next: Item[]) {
    setItems(next);
    setWishlist(new Set(next.map((i) => i.productId)));
  }

  async function remove(productId: string) {
    setBusy(productId);
    try {
      await api(`/wishlist/${productId}`, { method: "DELETE" });
      sync(items!.filter((i) => i.productId !== productId));
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy("");
    }
  }

  async function moveToCart(productId: string) {
    setBusy(productId);
    try {
      const cart = await api<Cart>(`/wishlist/${productId}/move-to-cart`, { method: "POST" });
      setCartCount(cart.count);
      sync(items!.filter((i) => i.productId !== productId));
      toast("Moved to your cart");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy("");
    }
  }

  if (!items) return <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />;

  return (
    <>
      <PageTitle sub="Pieces you saved for later. Prices and stock are live.">Your wishlist</PageTitle>
      {items.length === 0 ? (
        <EmptyState title="Nothing saved yet" text="Tap the heart on any product to save it here." action={<Link href="/products" className={buttonClass()}>Browse furniture</Link>} />
      ) : (
        <Card className="divide-y divide-line">
          {items.map(({ product: p }) => (
            <div key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md bg-surface-alt">
                <ProductImage product={p} />
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <Link href={`/products/${p.slug}`} className="font-medium hover:text-primary">{p.name}</Link>
                <p className="text-muted">{dims(p)} · {p.material}</p>
                <p className="mt-1 font-semibold tabular-nums">{formatPrice(p.price)}</p>
                {p.stock < 1 && <p className="text-xs text-danger">Out of stock</p>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => moveToCart(p.id)} disabled={p.stock < 1 || busy === p.id}>Move to cart</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(p.id)} disabled={busy === p.id}>Remove</Button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
