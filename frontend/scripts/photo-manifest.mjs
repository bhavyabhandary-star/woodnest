// Lists product photos in public/products (<product-slug>.jpg) so the site only
// asks for photos that exist. Runs before every dev start and build.
import { readdirSync, writeFileSync, existsSync } from "node:fs";

const dir = new URL("../public/products/", import.meta.url);
const slugs = existsSync(dir)
  ? readdirSync(dir)
      .filter((f) => /^[a-z0-9-]+\.jpg$/.test(f))
      .map((f) => f.replace(/\.jpg$/, ""))
      .sort()
  : [];
writeFileSync(new URL("../src/lib/photo-manifest.json", import.meta.url), JSON.stringify(slugs, null, 2) + "\n");
console.log(`product photos: ${slugs.length}`);
