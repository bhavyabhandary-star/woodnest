"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { ROOMS } from "@/lib/format";

export function Header() {
  const { user, cartCount, logout, loading } = useAuth();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur-md after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[linear-gradient(90deg,transparent,rgb(217_180_95/0.6),transparent)]">
      <div className="border-b border-primary/15 bg-[#1f130c] text-center text-[0.68rem] uppercase tracking-[0.3em] text-primary/90">
        <p className="mx-auto max-w-[1200px] truncate px-4 py-1.5">Delivery in 5 to 10 days · Assembly ₹499 an item · 30-day returns</p>
      </div>
      <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="flex flex-col leading-none">
          <span className="wn-gold-text font-display text-[1.7rem] font-semibold tracking-wide">WoodNest</span>
          <span className="mt-0.5 hidden text-[0.55rem] uppercase tracking-[0.42em] text-muted sm:block">Fine wood furniture</span>
        </Link>
        <nav className="hidden items-center gap-4 whitespace-nowrap text-sm md:flex">
          <Link href="/products" className="hover:text-primary">Shop all</Link>
          <Link href="/collections" className="hover:text-primary">Collections</Link>
          <Link href="/design-room" className="font-medium text-primary hover:text-primary-hover">Design Your Room</Link>
          <Link href="/room-helper" className="font-medium text-sage hover:text-primary">Room Helper</Link>
          <Link href="/showroom" className="font-medium text-ink hover:text-primary">Showroom</Link>
          {ROOMS.map((r) => (
            <Link key={r.value} href={`/rooms/${r.slug}`} className="hidden text-muted hover:text-primary xl:inline">
              {r.label}
            </Link>
          ))}
        </nav>
        <form
          className="ml-auto hidden flex-1 md:block md:max-w-xs"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/products?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search sofas, beds, teak…"
            aria-label="Search products"
            className="w-full rounded-full border border-line bg-surface px-4 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </form>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link href="/cart" data-cart-icon className="relative rounded-full px-3 py-2 text-sm hover:bg-surface-alt" aria-label={`Cart, ${cartCount} items`}>
            Cart
            {cartCount > 0 && (
              <span key={cartCount} className="wn-count absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          {loading ? null : user ? (
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} className="rounded-full px-3 py-2 text-sm hover:bg-surface-alt" aria-expanded={menu}>
                Hi, {user.name.split(" ")[0]} ▾
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-line bg-surface text-sm shadow-pop" onClick={() => setMenu(false)}>
                  <Link href="/orders" className="block px-4 py-2.5 hover:bg-surface-alt">My orders</Link>
                  <Link href="/wishlist" className="block px-4 py-2.5 hover:bg-surface-alt">Wishlist</Link>
                  {user.role === "ADMIN" && (
                    <Link href="/admin" className="block px-4 py-2.5 hover:bg-surface-alt">Admin</Link>
                  )}
                  <button
                    className="block w-full px-4 py-2.5 text-left hover:bg-surface-alt"
                    onClick={async () => {
                      await logout();
                      router.push("/");
                      router.refresh();
                    }}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover">
              Log in
            </Link>
          )}
        </div>
      </div>
      <nav className="flex gap-4 overflow-x-auto px-4 pb-2 text-sm md:hidden">
        <Link href="/products" className="whitespace-nowrap">Shop all</Link>
        <Link href="/collections" className="whitespace-nowrap">Collections</Link>
        <Link href="/design-room" className="whitespace-nowrap font-medium text-primary">Design Your Room</Link>
        <Link href="/room-helper" className="whitespace-nowrap font-medium text-sage">Room Helper</Link>
        <Link href="/showroom" className="whitespace-nowrap font-medium text-ink">Showroom</Link>
        {ROOMS.map((r) => (
          <Link key={r.value} href={`/rooms/${r.slug}`} className="whitespace-nowrap text-muted">
            {r.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
