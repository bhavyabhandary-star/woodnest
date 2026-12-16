"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Cart, Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { Alert, Badge, Button, Card, Field, Input, PageTitle } from "@/components/ui";
import { modelKind, OPENABLE } from "@/components/room3d/materials";
import { clampToRoom, findFreeSpot, fitsRoom, floorUsedPercent, overlapping, type Placed } from "@/components/room3d/layout";

// three.js needs the browser, so the 3D view loads only on the client.
const RoomScene = dynamic(() => import("@/components/room3d/RoomScene"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-muted">Loading the 3D room…</div>,
});

const STORAGE_KEY = "wn_room_v1";
const DEFAULT_ROOM = { l: 450, w: 380 };
const STARTER: Omit<Placed, "key">[] = [
  { slug: "aranya-3-seater-sofa", x: 0, z: -1.4, rot: 0 },
  { slug: "kaveri-coffee-table", x: 0, z: -0.3, rot: 0 },
  { slug: "tala-tv-unit", x: 0, z: 1.65, rot: 180 },
];

type Saved = { room: { l: number; w: number }; items: Placed[] };
let nextKey = 1;
const withKey = (p: Omit<Placed, "key">): Placed => ({ ...p, key: `i${nextKey++}` });

function DesignRoom() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, setCartCount, toast } = useAuth();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [room, setRoom] = useState(DEFAULT_ROOM);
  const [roomInput, setRoomInput] = useState({ l: String(DEFAULT_ROOM.l), w: String(DEFAULT_ROOM.w) });
  const [items, setItems] = useState<Placed[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  // Living-room products that have a 3D model.
  useEffect(() => {
    api<{ products: Product[] }>("/products?room=LIVING&limit=50")
      .then((r) => {
        const map: Record<string, Product> = {};
        for (const p of r.products) if (modelKind(p.category)) map[p.slug] = p;
        setProducts(map);
      })
      .catch((e) => setError(e.message));
  }, []);

  // Restore the last layout (this browser only), or start with the sofa, coffee table and TV unit.
  useEffect(() => {
    let start: Saved = { room: DEFAULT_ROOM, items: STARTER.map(withKey) };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        if (s.room && Array.isArray(s.items)) start = { room: s.room, items: s.items.map((i) => withKey({ slug: i.slug, x: i.x, z: i.z, rot: i.rot })) };
      }
    } catch {
      /* ignore a broken saved layout */
    }
    setRoom(start.room);
    setRoomInput({ l: String(start.room.l), w: String(start.room.w) });
    setItems(start.items);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify({ room, items }));
  }, [room, items, loaded]);

  // ?add=<slug> from a product page puts that piece in the room.
  const addSlug = params.get("add");
  useEffect(() => {
    if (!loaded || !addSlug || !products[addSlug]) return;
    setItems((cur) => {
      if (cur.some((i) => i.slug === addSlug)) return cur;
      const [x, z] = findFreeSpot(cur.filter((i) => products[i.slug]), products, addSlug, room.l, room.w);
      return [...cur, withKey({ slug: addSlug, x, z, rot: 0 })];
    });
    router.replace("/design-room");
  }, [loaded, addSlug, products, router, room]);

  const known = useMemo(() => items.filter((i) => products[i.slug]), [items, products]);
  const clashes = useMemo(() => overlapping(known, products), [known, products]);
  const tooBig = known.filter((i) => !fitsRoom(products[i.slug], i.rot, room.l, room.w));
  const total = known.reduce((n, i) => n + products[i.slug].price, 0);
  const floor = floorUsedPercent(known, products, room.l, room.w);
  const sel = known.find((i) => i.key === selected) ?? null;

  function update(key: string, patch: Partial<Placed>) {
    setItems((cur) => cur.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  }
  function rotate(key: string) {
    const it = items.find((i) => i.key === key);
    if (!it) return;
    const rot = ((it.rot + 90) % 360) as Placed["rot"];
    const [x, z] = clampToRoom(it.x, it.z, products[it.slug], rot, room.l, room.w);
    update(key, { rot, x, z });
  }
  function add(slug: string) {
    const key = `i${nextKey}`;
    const [x, z] = findFreeSpot(known, products, slug, room.l, room.w);
    setItems((cur) => [...cur, withKey({ slug, x, z, rot: 0 })]);
    setSelected(key);
  }
  function remove(key: string) {
    setItems((cur) => cur.filter((i) => i.key !== key));
    setSelected(null);
  }
  function applyRoom(e: React.FormEvent) {
    e.preventDefault();
    const l = Math.round(Number(roomInput.l));
    const w = Math.round(Number(roomInput.w));
    if (!(l >= 250 && l <= 800 && w >= 250 && w <= 800)) {
      setError("Room length and width must each be between 250 and 800 cm.");
      return;
    }
    setError("");
    setRoom({ l, w });
    setItems((cur) =>
      cur.map((i) => {
        if (!products[i.slug]) return i;
        const [x, z] = clampToRoom(i.x, i.z, products[i.slug], i.rot, l, w);
        return { ...i, x, z };
      }),
    );
  }
  function reset() {
    setRoom(DEFAULT_ROOM);
    setRoomInput({ l: String(DEFAULT_ROOM.l), w: String(DEFAULT_ROOM.w) });
    setItems(STARTER.map(withKey));
    setSelected(null);
  }

  async function addAllToCart() {
    if (!user) {
      router.push("/login?next=/design-room");
      return;
    }
    setAdding(true);
    try {
      let cart: Cart | null = null;
      const counts = new Map<string, number>();
      for (const i of known) counts.set(products[i.slug].id, (counts.get(products[i.slug].id) ?? 0) + 1);
      for (const [productId, quantity] of counts) cart = await api<Cart>("/cart", { method: "POST", body: { productId, quantity, assembly: false } });
      if (cart) setCartCount(cart.count);
      toast(`Added ${known.length} piece${known.length === 1 ? "" : "s"} to your cart`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) router.push("/login?next=/design-room");
      else toast((e as Error).message, "error");
    } finally {
      setAdding(false);
    }
  }

  const catalogue = Object.values(products).sort((a, b) => a.price - b.price);

  return (
    <>
      <PageTitle sub="Arrange real WoodNest pieces at their true size in a 3D living room. Drag to move, use Rotate to turn, and drag empty space to look around.">
        Design your room
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <div className="relative h-[460px] overflow-hidden rounded-2xl border border-line bg-surface-alt md:h-[560px]">
            {loaded && <RoomScene roomL={room.l} roomW={room.w} items={known} products={products} selected={selected} clashes={clashes} opened={opened} onSelect={setSelected} onMove={(k, x, z) => update(k, { x, z })} />}
            {sel && (
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 whitespace-nowrap [&>*]:whitespace-nowrap rounded-full border border-line bg-surface/95 p-1.5 shadow-pop">
                <Button size="sm" variant="secondary" onClick={() => rotate(sel.key)}>↻ Rotate</Button>
                {OPENABLE.includes(modelKind(products[sel.slug].category)!) && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setOpened((cur) => {
                        const next = new Set(cur);
                        if (next.has(sel.key)) next.delete(sel.key);
                        else next.add(sel.key);
                        return next;
                      })
                    }
                  >
                    {opened.has(sel.key) ? "Close doors" : "Open doors"}
                  </Button>
                )}
                <Link href={`/products/${sel.slug}`} className="rounded-full px-3 py-1.5 text-sm hover:bg-surface-alt">Details</Link>
                <Button size="sm" variant="ghost" onClick={() => remove(sel.key)}>Remove</Button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge tone="neutral">Room {room.l} × {room.w} cm</Badge>
            <Badge tone={floor > 50 ? "warning" : "sage"}>Furniture covers {floor}% of the floor</Badge>
            {clashes.size > 0 && <Badge tone="danger">Some pieces overlap (shown in red)</Badge>}
            {tooBig.length > 0 && <Badge tone="danger">{tooBig.length} piece{tooBig.length > 1 ? "s" : ""} too big for this room</Badge>}
          </div>
          <p className="text-xs text-muted">Models are drawn to each product&apos;s listed size and finish. They show fit and layout, not every detail of the real piece.</p>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <form onSubmit={applyRoom} className="space-y-3">
              <p className="font-medium">Your room</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Length (cm)"><Input inputMode="numeric" value={roomInput.l} onChange={(e) => setRoomInput({ ...roomInput, l: e.target.value })} /></Field>
                <Field label="Width (cm)"><Input inputMode="numeric" value={roomInput.w} onChange={(e) => setRoomInput({ ...roomInput, w: e.target.value })} /></Field>
              </div>
              {error && <Alert tone="danger">{error}</Alert>}
              <div className="flex gap-2">
                <Button type="submit" size="sm" variant="secondary">Update room</Button>
                <Button type="button" size="sm" variant="ghost" onClick={reset}>Start over</Button>
              </div>
            </form>
          </Card>

          <Card className="p-4">
            <p className="mb-2 font-medium">Living room pieces</p>
            <ul className="divide-y divide-line text-sm">
              {catalogue.map((p) => {
                const count = known.filter((i) => i.slug === p.slug).length;
                return (
                  <li key={p.slug} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-muted">{p.lengthCm} × {p.widthCm} cm · {formatPrice(p.price)}{count ? ` · ${count} in room` : ""}</p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => add(p.slug)} disabled={p.stock < 1}>Add</Button>
                  </li>
                );
              })}
              {catalogue.length === 0 && <li className="py-2 text-muted">Loading products…</li>}
            </ul>
          </Card>

          <Card className="space-y-3 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">{known.length} piece{known.length === 1 ? "" : "s"} in this room</span>
              <span className="text-lg font-semibold tabular-nums">{formatPrice(total)}</span>
            </div>
            <Button className="w-full" onClick={addAllToCart} loading={adding} disabled={known.length === 0}>Add all to cart</Button>
            <p className="text-xs text-muted">Your layout is saved in this browser. Prices are checked again at checkout.</p>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function DesignRoomPage() {
  return (
    <Suspense>
      <DesignRoom />
    </Suspense>
  );
}
