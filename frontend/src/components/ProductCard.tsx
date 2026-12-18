import Link from "next/link";
import type { Product } from "@/lib/types";
import { dims, formatPrice, roomLabel } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { Badge } from "./ui";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product }: { product: Product }) {
  const out = product.stock < 1;
  return (
    <div className="relative">
    <Link
      href={`/products/${product.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_22px_50px_rgb(0_0_0/0.45),0_0_0_1px_rgb(217_180_95/0.25)] ${out ? "opacity-60" : ""}`}
    >
      <div className="aspect-[4/3] overflow-hidden bg-surface-alt">
        <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
          <ProductImage product={product} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center gap-2">
          <Badge tone="sage">{roomLabel(product.room)}</Badge>
          <span className="text-xs text-muted">{product.category}</span>
        </div>
        <h3 className="font-display text-xl leading-snug transition-colors duration-300 group-hover:text-primary">{product.name}</h3>
        <p className="text-xs text-muted">
          {dims(product)} · {product.material}
        </p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <span className="text-lg font-semibold tabular-nums text-primary">{formatPrice(product.price)}</span>
          {out ? <Badge tone="danger">Out of stock</Badge> : product.stock <= 3 ? <Badge tone="warning">Only {product.stock} left</Badge> : null}
        </div>
      </div>
    </Link>
    {product.id !== "preview" && <WishlistButton productId={product.id} className="absolute right-3 top-3" />}
    </div>
  );
}
