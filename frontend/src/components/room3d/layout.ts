// Pure layout maths for the room designer (no 3D code), so it is easy to test.
export type Placed = { key: string; slug: string; x: number; z: number; rot: 0 | 90 | 180 | 270 };
export type Footprint = { lengthCm: number; widthCm: number };

/** Half-size of an item on the floor in metres, after rotation. */
export function halfExtents(f: Footprint, rot: number): [number, number] {
  const turned = rot === 90 || rot === 270;
  const hx = (turned ? f.widthCm : f.lengthCm) / 200;
  const hz = (turned ? f.lengthCm : f.widthCm) / 200;
  return [hx, hz];
}

/** Keep an item inside the room and snap it to a 5 cm grid. */
export function clampToRoom(x: number, z: number, f: Footprint, rot: number, roomL: number, roomW: number): [number, number] {
  const [hx, hz] = halfExtents(f, rot);
  const snap = (v: number) => Math.round(v * 20) / 20;
  const maxX = Math.max(0, roomL / 200 - hx);
  const maxZ = Math.max(0, roomW / 200 - hz);
  return [Math.min(maxX, Math.max(-maxX, snap(x))), Math.min(maxZ, Math.max(-maxZ, snap(z)))];
}

export function fitsRoom(f: Footprint, rot: number, roomL: number, roomW: number): boolean {
  const [hx, hz] = halfExtents(f, rot);
  return hx * 2 <= roomL / 100 + 1e-6 && hz * 2 <= roomW / 100 + 1e-6;
}

/** Keys of items whose footprints overlap another item (2 cm tolerance). */
export function overlapping(items: Placed[], dims: Record<string, Footprint>): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      const fa = dims[a.slug];
      const fb = dims[b.slug];
      if (!fa || !fb) continue;
      const [ax, az] = halfExtents(fa, a.rot);
      const [bx, bz] = halfExtents(fb, b.rot);
      if (Math.abs(a.x - b.x) < ax + bx - 0.02 && Math.abs(a.z - b.z) < az + bz - 0.02) {
        out.add(a.key);
        out.add(b.key);
      }
    }
  }
  return out;
}

export function floorUsedPercent(items: Placed[], dims: Record<string, Footprint>, roomL: number, roomW: number): number {
  const used = items.reduce((n, p) => n + (dims[p.slug] ? dims[p.slug].lengthCm * dims[p.slug].widthCm : 0), 0);
  return Math.round((used / (roomL * roomW)) * 100);
}

/** First spot on a 25 cm grid, nearest the middle, where a new item fits without overlapping. */
export function findFreeSpot(items: Placed[], dims: Record<string, Footprint>, slug: string, roomL: number, roomW: number): [number, number] {
  const f = dims[slug];
  if (!f) return [0, 0];
  const spots: [number, number][] = [];
  for (let x = -roomL / 200; x <= roomL / 200; x += 0.25) for (let z = -roomW / 200; z <= roomW / 200; z += 0.25) spots.push([x, z]);
  spots.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  for (const [sx, sz] of spots) {
    const [x, z] = clampToRoom(sx, sz, f, 0, roomL, roomW);
    const trial = [...items, { key: "__new", slug, x, z, rot: 0 as const }];
    if (!overlapping(trial, dims).has("__new")) return [x, z];
  }
  return [0, 0];
}
