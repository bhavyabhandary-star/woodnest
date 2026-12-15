import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Catalogue } from "@/components/Catalogue";
import { PageTitle } from "@/components/ui";
import { ROOMS } from "@/lib/format";

export function generateStaticParams() {
  return ROOMS.map((r) => ({ room: r.slug }));
}

export default async function RoomPage({ params }: { params: Promise<{ room: string }> }) {
  const { room } = await params;
  const r = ROOMS.find((x) => x.slug === room);
  if (!r) notFound();
  return (
    <>
      <PageTitle sub={r.blurb}>{r.label}</PageTitle>
      <Suspense>
        <Catalogue fixedRoom={r.value} />
      </Suspense>
    </>
  );
}
