"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import { EmptyState, buttonClass } from "./ui";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/pincodes", label: "Pincodes" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/returns", label: "Returns" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${pathname}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />;
  if (user.role !== "ADMIN") {
    return <EmptyState title="Admins only" text="Your account doesn't have access to the admin pages." action={<Link href="/" className={buttonClass()}>Back to the store</Link>} />;
  }

  return (
    <div className="grid gap-8 md:grid-cols-[180px_1fr]">
      <nav className="flex gap-2 overflow-x-auto md:flex-col">
        <p className="hidden px-3 pb-1 text-xs font-medium uppercase tracking-[0.2em] text-primary md:block">WoodNest Admin</p>
        {NAV.map((n) => {
          const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors duration-200 ${active ? "bg-primary text-white font-medium" : "text-muted hover:bg-surface-alt hover:text-ink"}`}>
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
