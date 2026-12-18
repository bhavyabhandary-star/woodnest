"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Cart, RoomHelperResult } from "@/lib/types";
import { dims, formatPrice, ROOMS } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { ProductImage } from "@/components/ProductImage";
import { Alert, Badge, Button, Card, Field, Input, PageTitle, Select } from "@/components/ui";

const EXAMPLES = ["Warm, minimal, light wood", "Classic teak, family friendly", "Compact for a rented flat"];

export default function RoomHelperPage() {
  const router = useRouter();
  const { user, setCartCount, toast } = useAuth();
  const [form, setForm] = useState({ room: "LIVING", lengthCm: "400", widthCm: "350", style: "", budget: "80000" });
  const [result, setResult] = useState<RoomHelperResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const r = await api<RoomHelperResult>("/room-helper", {
        method: "POST",
        body: { ...form, lengthCm: Number(form.lengthCm), widthCm: Number(form.widthCm), budget: Number(form.budget) },
      });
      setResult(r);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function addAll() {
    if (!result) return;
    if (!user) {
      router.push("/login?next=/room-helper");
      return;
    }
    setAdding(true);
    try {
      let cart: Cart | null = null;
      for (const pick of result.picks) {
        cart = await api<Cart>("/cart", { method: "POST", body: { productId: pick.product.id, quantity: 1, assembly: false } });
      }
      if (cart) setCartCount(cart.count);
      toast(`Added ${result.picks.length} pieces to your cart`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.push("/login?next=/room-helper");
      else toast((err as Error).message, "error");
    } finally {
      setAdding(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageTitle sub="Tell us about your room. We'll pick pieces from our range that fit the floor, your style and your budget.">AI Room Helper</PageTitle>
      <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit p-5">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Room">
              <Select value={form.room} onChange={set("room")}>
                {ROOMS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Length (cm)"><Input inputMode="numeric" value={form.lengthCm} onChange={set("lengthCm")} /></Field>
              <Field label="Width (cm)"><Input inputMode="numeric" value={form.widthCm} onChange={set("widthCm")} /></Field>
            </div>
            <Field label="Style you like" hint="For example: warm, minimal, light wood">
              <Input value={form.style} maxLength={300} onChange={set("style")} placeholder="Describe the look and feel" />
            </Field>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" onClick={() => setForm({ ...form, style: ex })} className="rounded-full border border-line px-3 py-1 text-xs hover:border-accent">
                  {ex}
                </button>
              ))}
            </div>
            <Field label="Budget (₹)"><Input inputMode="numeric" value={form.budget} onChange={set("budget")} /></Field>
            {error && <Alert tone="danger">{error}</Alert>}
            <Button type="submit" className="w-full" loading={loading}>Suggest furniture</Button>
            <p className="text-xs text-muted">Suggestions come only from WoodNest products in stock. Prices are checked again at checkout.</p>
          </form>
        </Card>

        <div className="space-y-4" aria-live="polite">
          {loading && <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />}
          {!loading && !result && (
            <Card className="p-6 text-sm text-muted">
              Your suggestions will appear here, with why each piece suits the room, the total price and how much floor it takes up.
            </Card>
          )}
          {result && (
            <>
              {result.message && <Alert tone="warning">{result.message}</Alert>}
              {result.picks.length > 0 && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="sage">{result.retrieval === "vector" ? "Found by AI semantic search" : "Found by keyword match"}</Badge>
                    <Badge tone="neutral">{result.ai ? `Explained by Claude` : "Explained from product data"}</Badge>
                  </div>
                  {result.overview && <p className="text-sm leading-relaxed">{result.overview}</p>}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {result.picks.map(({ product: p, reason }) => (
                      <Card
                        key={p.id}
                        className="group overflow-hidden transition-all duration-500 has-[a:hover]:border-primary/50 has-[a:hover]:shadow-[0_22px_50px_rgb(0_0_0/0.45)]"
                      >
                        <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true" className="block aspect-[4/3] cursor-pointer overflow-hidden bg-surface-alt">
                          <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-has-[a:hover]:scale-[1.04]">
                            <ProductImage product={p} />
                          </div>
                        </Link>
                        <div className="space-y-1.5 p-4 text-sm">
                          <Link href={`/products/${p.slug}`} className="block cursor-pointer font-display text-lg transition-colors duration-300 group-has-[a:hover]:text-primary">{p.name}</Link>
                          <p className="text-xs text-muted">{dims(p)} · {p.material}, {p.finish}</p>
                          <p>{reason}</p>
                          <p className="font-semibold tabular-nums">{formatPrice(p.price)}</p>
                        </div>
                      </Card>
                    ))}
                  </div>
                  <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <dl className="flex flex-wrap gap-6 text-sm">
                      <div><dt className="text-muted">Total</dt><dd className="text-lg font-semibold tabular-nums">{formatPrice(result.total)}</dd></div>
                      {result.budget && <div><dt className="text-muted">Budget</dt><dd className="text-lg tabular-nums">{formatPrice(result.budget)}</dd></div>}
                      {result.floorUsedPercent !== undefined && <div><dt className="text-muted">Floor used</dt><dd className="text-lg tabular-nums">{result.floorUsedPercent}%</dd></div>}
                    </dl>
                    <Button onClick={addAll} loading={adding}>Add all to cart</Button>
                  </Card>
                  <p className="text-xs text-muted">{result.ai ? `Reasons written by AI (${result.model}) from our product data.` : "Products ranked with Voyage embeddings over our catalogue; sizes, budget and floor space checked by the server."} Check sizes before you buy.</p>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
