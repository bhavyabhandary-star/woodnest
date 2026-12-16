"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "./AuthProvider";

export function WishlistButton({ productId, className = "", withLabel = false }: { productId: string; className?: string; withLabel?: boolean }) {
  const { user, wishlist, setWishlist, toast } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const saved = wishlist.has(productId);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setBusy(true);
    try {
      await api(`/wishlist/${productId}`, { method: saved ? "DELETE" : "POST" });
      const next = new Set(wishlist);
      if (saved) next.delete(productId);
      else next.add(productId);
      setWishlist(next);
      toast(saved ? "Removed from your wishlist" : "Saved to your wishlist");
    } catch (err) {
      toast((err as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 p-2 text-lg leading-none transition-colors hover:border-accent ${saved ? "text-danger" : "text-muted"} ${className}`}
    >
      <span aria-hidden>{saved ? "♥" : "♡"}</span>
      {withLabel && <span className="pr-1 text-sm">{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
