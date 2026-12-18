"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Cart } from "@/lib/types";
import { dims, formatPrice } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { ProductImage } from "@/components/ProductImage";
import { Button, EmptyState, PageTitle, buttonClass } from "@/components/ui";
import { OrderSummary } from "@/components/OrderSummary";

export default function CartPage() {
  const router = useRouter();
  const { setCartCount, toast } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Cart>("/cart")
      .then((c) => {
        setCart(c);
        setCartCount(c.count);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace("/login?next=/cart");
        else setError(e.message);
      });
  }, [router, setCartCount]);

  async function update(itemId: string, body: { quantity?: number; assembly?: boolean } | null) {
    setBusy(itemId);
    try {
      const c = await api<Cart>(`/cart/${itemId}`, body ? { method: "PATCH", body } : { method: "DELETE" });
      setCart(c);
      setCartCount(c.count);
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(null);
    }
  }

  if (error) return <EmptyState title="Couldn't load your cart" text={error} />;
  if (!cart) return <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />;
  if (cart.items.length === 0) {
    return (
      <>
        <PageTitle>Your cart</PageTitle>
        <EmptyState title="Your cart is empty" text="Find something you love and add it here." action={<Link href="/products" className={buttonClass()}>Browse furniture</Link>} />
      </>
    );
  }

  return (
    <>
      <PageTitle sub="Your cart is saved to your account, so it is still here next time you log in.">Your cart</PageTitle>
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <ul className="space-y-4">
          {cart.items.map((line) => (
            <li key={line.id} className={`flex gap-4 rounded-xl border border-line bg-surface p-4 shadow-card ${busy === line.id ? "opacity-60" : ""}`}>
              <Link href={`/products/${line.product.slug}`} className="h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                <ProductImage product={line.product} />
              </Link>
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex justify-between gap-2">
                  <div>
                    <Link href={`/products/${line.product.slug}`} className="font-display text-lg hover:text-primary">{line.product.name}</Link>
                    <p className="text-xs text-muted">{dims(line.product)} · {line.product.material} · {line.product.finish}</p>
                    <p className="text-sm text-muted">{formatPrice(line.product.price)} each</p>
                  </div>
                  <p className="text-right font-semibold tabular-nums">{formatPrice(line.lineTotal)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center rounded-full border border-line">
                    <button className="px-3 py-1 disabled:opacity-40" disabled={line.quantity <= 1 || !!busy} onClick={() => update(line.id, { quantity: line.quantity - 1 })} aria-label="Decrease quantity">−</button>
                    <span className="w-6 text-center tabular-nums">{line.quantity}</span>
                    <button className="px-3 py-1 disabled:opacity-40" disabled={line.quantity >= Math.min(10, line.product.stock) || !!busy} onClick={() => update(line.id, { quantity: line.quantity + 1 })} aria-label="Increase quantity">+</button>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={line.assembly} disabled={!!busy} onChange={(e) => update(line.id, { assembly: e.target.checked })} className="h-4 w-4 accent-[--primary]" />
                    Assembly {line.assembly ? `(+${formatPrice(line.assemblyFee)})` : `(+₹499 × ${line.quantity})`}
                  </label>
                  <button className="ml-auto text-danger hover:underline" disabled={!!busy} onClick={() => update(line.id, null)}>Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <OrderSummary cart={cart}>
            <Button size="lg" className="mt-5 w-full" onClick={() => router.push("/checkout")}>Checkout</Button>
            <p className="mt-3 text-center text-xs text-muted">Delivery in 5 to 10 days · 30-day returns</p>
          </OrderSummary>
        </div>
      </div>
    </>
  );
}
