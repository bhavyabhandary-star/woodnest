"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Cart, Order, PincodeResult } from "@/lib/types";
import { formatPrice, formatShortDate } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { OrderSummary } from "@/components/OrderSummary";
import { findMyLocation } from "@/lib/location";
import { Alert, Button, Card, EmptyState, Field, Input, PageTitle, buttonClass } from "@/components/ui";

type CheckoutResult = { orderId: string; provider: "STRIPE" | "SIMULATED"; redirectUrl?: string; total: number };

function CheckoutInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, setCartCount } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [form, setForm] = useState({ fullName: "", phone: "", addressLine: "", city: "", pincode: "" });
  const [pin, setPin] = useState<PincodeResult | null>(null);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [pending, setPending] = useState<CheckoutResult | null>(null);
  const [paying, setPaying] = useState<"success" | "failure" | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");

  async function fillFromLocation() {
    setLocError("");
    setLocating(true);
    try {
      const loc = await findMyLocation();
      if (!loc.pincode) setLocError("We found your area but not its pincode. Please type it.");
      setForm((f) => ({ ...f, pincode: loc.pincode ?? f.pincode, city: loc.city ?? f.city }));
    } catch (e) {
      setLocError((e as Error).message);
    } finally {
      setLocating(false);
    }
  }

  useEffect(() => {
    api<Cart>("/cart")
      .then(setCart)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace("/login?next=/checkout");
        else setError(e.message);
      });
    const saved = localStorage.getItem("wn_pincode");
    if (saved) setForm((f) => ({ ...f, pincode: saved }));
  }, [router]);

  useEffect(() => {
    if (user && !form.fullName) setForm((f) => ({ ...f, fullName: user.name }));
  }, [user, form.fullName]);

  // Check the pincode as soon as 6 digits are typed, so the shopper knows before paying.
  useEffect(() => {
    if (!/^\d{6}$/.test(form.pincode)) {
      setPin(null);
      return;
    }
    api<PincodeResult>(`/pincodes/${form.pincode}/check`).then((r) => {
      setPin(r);
      if (r.serviceable && r.city) setForm((f) => (f.city ? f : { ...f, city: r.city! }));
    });
  }, [form.pincode]);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const r = await api<CheckoutResult>("/orders/checkout", { method: "POST", body: form });
      localStorage.setItem("wn_pincode", form.pincode);
      if (r.provider === "STRIPE" && r.redirectUrl) {
        window.location.href = r.redirectUrl; // Stripe's test-mode payment page
        return;
      }
      setPending(r);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPlacing(false);
    }
  }

  async function simulate(outcome: "success" | "failure") {
    if (!pending) return;
    setPaying(outcome);
    setError("");
    try {
      const { order } = await api<{ order: Order }>(`/orders/${pending.orderId}/simulate`, { method: "POST", body: { outcome } });
      setCartCount(0);
      router.push(`/orders/${order.id}?placed=1`);
    } catch (err) {
      setError((err as Error).message);
      setPending(null);
    } finally {
      setPaying(null);
    }
  }

  if (!cart) return error ? <EmptyState title="Couldn't load checkout" text={error} /> : <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />;
  if (cart.items.length === 0 && !pending) {
    return <EmptyState title="Your cart is empty" text="Add something to your cart before checking out." action={<Link href="/products" className={buttonClass()}>Browse furniture</Link>} />;
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageTitle>Checkout</PageTitle>
      {params.get("cancelled") && !pending && (
        <div className="mb-6"><Alert tone="warning">Payment was cancelled. You were not charged and your cart is unchanged.</Alert></div>
      )}
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-display text-xl">1. Delivery address</h2>
            <form id="address" onSubmit={placeOrder} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
              <Field label="Full name"><Input autoComplete="name" value={form.fullName} onChange={set("fullName")} disabled={!!pending} /></Field>
              <Field label="Mobile number" hint="10 digits"><Input inputMode="numeric" maxLength={10} autoComplete="tel-national" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} disabled={!!pending} /></Field>
              <div className="sm:col-span-2"><Field label="Address"><Input autoComplete="street-address" value={form.addressLine} onChange={set("addressLine")} disabled={!!pending} /></Field></div>
              <Field label="Pincode">
                <Input inputMode="numeric" maxLength={6} autoComplete="postal-code" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })} disabled={!!pending} />
              </Field>
              <Field label="City"><Input autoComplete="address-level2" value={form.city} onChange={set("city")} disabled={!!pending} /></Field>
              <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                <Button type="button" variant="secondary" size="sm" onClick={fillFromLocation} loading={locating} disabled={!!pending}>📍 Use my location</Button>
                <span className="text-xs text-muted">Fills pincode and city. Your location is used once and not saved.</span>
                {locError && <span className="w-full text-xs text-danger">{locError}</span>}
              </div>
              {pin && (
                <div className="sm:col-span-2">
                  {pin.serviceable ? (
                    <Alert tone="success">✓ We deliver to {pin.city}. Expected between {formatShortDate(pin.deliveryFrom!)} and {formatShortDate(pin.deliveryTo!)}.</Alert>
                  ) : (
                    <Alert tone="danger">✗ {pin.message} You can&apos;t place this order to this pincode.</Alert>
                  )}
                </div>
              )}
            </form>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-xl">2. Payment</h2>
            {!pending ? (
              <>
                <p className="mt-2 text-sm text-muted">
                  Test mode: no real money is taken. With Stripe, use card <span className="font-mono">4242 4242 4242 4242</span>, any future date and any CVC.
                </p>
                {error && <div className="mt-4"><Alert tone="danger">{error}</Alert></div>}
                <Button type="submit" form="address" size="lg" className="mt-5 w-full sm:w-auto" loading={placing} disabled={pin !== null && !pin.serviceable}>
                  Place order and pay {formatPrice(cart.total)}
                </Button>
              </>
            ) : (
              <div className="mt-4 space-y-4">
                <Alert tone="info">
                  <strong>Simulated payment.</strong> Stripe isn&apos;t configured, so WoodNest is using its built-in test payment. Your order is saved and waiting for payment.
                </Alert>
                {error && <Alert tone="danger">{error}</Alert>}
                <div className="flex flex-wrap gap-3">
                  <Button size="lg" onClick={() => simulate("success")} loading={paying === "success"} disabled={!!paying}>Pay {formatPrice(pending.total)} (test)</Button>
                  <Button size="lg" variant="danger" onClick={() => simulate("failure")} loading={paying === "failure"} disabled={!!paying}>Simulate a failed payment</Button>
                </div>
              </div>
            )}
          </Card>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary cart={cart}>
            <ul className="mt-4 space-y-1 border-t border-line pt-3 text-xs text-muted">
              {cart.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-2">
                  <span>{i.product.name} × {i.quantity}{i.assembly ? " + assembly" : ""}</span>
                  <span className="tabular-nums">{formatPrice(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </OrderSummary>
        </div>
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense>
      <CheckoutInner />
    </Suspense>
  );
}
