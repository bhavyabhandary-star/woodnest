import type { Cart } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { Card } from "./ui";

export function OrderSummary({ cart, children }: { cart: Pick<Cart, "subtotal" | "assemblyFee" | "total" | "count">; children?: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="font-display text-xl">Order summary</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Items ({cart.count})</dt><dd className="tabular-nums">{formatPrice(cart.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Assembly</dt><dd className="tabular-nums">{formatPrice(cart.assemblyFee)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="text-success">Free</dd></div>
        <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(cart.total)}</dd></div>
      </dl>
      {children}
    </Card>
  );
}
