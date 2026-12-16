// Lists product photos in public/products so the site only asks for photos that exist.
// <slug>.jpg is the main photo; <slug>_2.jpg (and _3 ...) are extra views, e.g. doors or drawers open.
// Runs before every dev start and build.
import { readdirSync, writeFileSync, existsSync } from "node:fs";

const dir = new URL("../public/products/", import.meta.url);
const files = existsSync(dir) ? readdirSync(dir).filter((f) => /^[a-z0-9-]+(_\d+)?\.jpg$/.test(f)) : [];
const photos = {};
for (const f of files.sort()) {
  const [, slug, n] = f.match(/^([a-z0-9-]+?)(?:_(\d+))?\.jpg$/);
  (photos[slug] ??= []).push({ file: f, n: n ? Number(n) : 1 });
}
const manifest = Object.fromEntries(
  Object.entries(photos)
    .filter(([, list]) => list.some((p) => p.n === 1))
    .map(([slug, list]) => [slug, list.sort((a, b) => a.n - b.n).map((p) => `/products/${p.file}`)]),
);
writeFileSync(new URL("../src/lib/photo-manifest.json", import.meta.url), JSON.stringify(manifest, null, 2) + "\n");
console.log(`product photos: ${Object.keys(manifest).length} products, ${files.length} files`);
