import Link from "next/link";
import { COLLECTIONS } from "@/lib/collections";

/** Row of theme chips linking to each collection. */
export function CollectionChips({ only, label = "Shop by theme" }: { only?: string[]; label?: string }) {
  const list = only ? COLLECTIONS.filter((c) => only.includes(c.key)) : COLLECTIONS;
  if (list.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted">{label}:</span>
      {list.map((c) => (
        <Link key={c.key} href={`/collections/${c.key}`} className="rounded-full px-3 py-1.5 text-xs font-medium shadow-sm transition hover:-translate-y-0.5" style={{ background: c.bg, color: c.ink }}>
          <span aria-hidden>{c.icon}</span> {c.name}
        </Link>
      ))}
    </div>
  );
}
