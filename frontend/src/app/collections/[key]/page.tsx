import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Catalogue } from "@/components/Catalogue";
import { CollectionBanner } from "@/components/CollectionBanner";
import { COLLECTIONS, collectionByKey } from "@/lib/collections";

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ key: c.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }) {
  const c = collectionByKey((await params).key);
  return { title: c ? `${c.name} collection · WoodNest` : "Collection · WoodNest" };
}

export default async function CollectionPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const c = collectionByKey(key);
  if (!c) notFound();
  return (
    <>
      <nav className="mb-4 text-sm text-muted">
        <Link href="/collections" className="hover:text-primary">Collections</Link> / {c.name}
      </nav>
      <div className="mb-8">
        <CollectionBanner c={c} />
      </div>
      <Suspense>
        <Catalogue fixedCollection={c.key} />
      </Suspense>
    </>
  );
}
