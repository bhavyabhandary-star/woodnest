"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { COLLECTIONS } from "@/lib/collections";
import { formatPrice } from "@/lib/format";
import { CollectionBanner } from "@/components/CollectionBanner";
import { PageTitle } from "@/components/ui";

type Summary = { key: string; count: number; fromPrice: number | null };

export default function CollectionsPage() {
  const [stats, setStats] = useState<Record<string, Summary>>({});
  useEffect(() => {
    api<{ collections: Summary[] }>("/products/collections")
      .then((d) => setStats(Object.fromEntries(d.collections.map((c) => [c.key, c]))))
      .catch(() => {});
  }, []);
  return (
    <>
      <PageTitle sub="Rooms built around what you love. Every piece is still sized in centimetres and delivered in 5 to 10 days.">Themed collections</PageTitle>
      <div className="grid gap-5 sm:grid-cols-2">
        {COLLECTIONS.map((c, i) => (
          <Link key={c.key} href={`/collections/${c.key}`} className={`block transition hover:-translate-y-0.5 hover:shadow-pop ${i === 0 ? "sm:col-span-2" : ""}`}>
            <CollectionBanner c={c} size={i === 0 ? "lg" : "sm"} count={stats[c.key]?.count} fromPrice={stats[c.key]?.fromPrice ? formatPrice(stats[c.key].fromPrice!) : null} />
          </Link>
        ))}
      </div>
    </>
  );
}
