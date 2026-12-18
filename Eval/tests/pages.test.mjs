// WoodNest web pages eval: each shopper and admin page loads (HTTP 200) and shows its key text.
// Run with the frontend running (EVAL_WEB_URL, default http://localhost:3000).
import { test } from "node:test";
import assert from "node:assert/strict";
import { WEB } from "./helpers.mjs";

const pages = [
  ["TC-WEB-01", "/", "WoodNest"],
  ["TC-WEB-02", "/products", "All furniture"],
  ["TC-WEB-03", "/rooms/living", "Living"],
  ["TC-WEB-04", "/products/aranya-3-seater-sofa", "WoodNest"],
  ["TC-WEB-05", "/collections", "Themed collections"],
  ["TC-WEB-06", "/collections/chess", "Chess Club"],
  ["TC-WEB-07", "/room-helper", "Room Helper"],
  ["TC-WEB-08", "/design-room", "WoodNest"],
  ["TC-WEB-09", "/login", "WoodNest"],
  ["TC-WEB-10", "/register", "WoodNest"],
  ["TC-WEB-11", "/cart", "WoodNest"],
  ["TC-WEB-12", "/admin", "WoodNest"],
  ["TC-WEB-13", "/products/kala-paint-drawer-chest.jpg", null],
  ["TC-WEB-16", "/showroom", "Showroom"],
];

for (const [id, path, text] of pages) {
  test(`${id} ${path} loads`, async () => {
    const r = await fetch(`${WEB}${path}`);
    assert.equal(r.status, 200, `${path} gave ${r.status}`);
    if (text) assert.ok((await r.text()).includes(text), `${path} is missing "${text}"`);
  });
}

test("TC-WEB-14 unknown page shows the 404 page", async () => {
  const r = await fetch(`${WEB}/no-such-page-xyz`);
  assert.equal(r.status, 404);
});

test("TC-WEB-15 the site proxies /api to the backend", async () => {
  const r = await fetch(`${WEB}/api/products/facets`);
  assert.equal(r.status, 200);
});
