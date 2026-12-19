// WoodNest API eval: every feature in ../feature-checklist.md that the server can prove.
// Run: npm run eval (from backend/) with the backend running, or set EVAL_API_URL.
// Test IDs match ../test-cases.md. Tests run in order and share state (one shopper's journey).
import { test } from "node:test";
import assert from "node:assert/strict";
import { ADDRESS, ADMIN, API, EVAL_DOMAIN, RUN, client, daysBetween } from "./helpers.mjs";

const shopper = client();
const other = client();
const admin = client();
const guest = client();
const email = `shopper-${RUN}@${EVAL_DOMAIN}`;
const password = `Eval-${RUN}-pass`;
const S = {}; // shared state

// ---------- Health ----------
test("TC-SYS-01 API health check responds", async () => {
  const r = await guest.get("/api/health");
  assert.equal(r.status, 200, `API not reachable at ${API}`);
});

// ---------- FR01 Auth ----------
test("TC-AUTH-01 register rejects a short password", async () => {
  const r = await guest.post("/api/auth/register", { name: "Eval", email: `short-${RUN}@${EVAL_DOMAIN}`, password: "123" });
  assert.equal(r.status, 400);
});
test("TC-AUTH-02 register rejects a bad email", async () => {
  const r = await guest.post("/api/auth/register", { name: "Eval", email: "not-an-email", password: "longenough1" });
  assert.equal(r.status, 400);
});
test("TC-AUTH-03 register creates a shopper and logs them in", async () => {
  const r = await shopper.post("/api/auth/register", { name: "Eval Shopper", email, password });
  assert.equal(r.status, 201);
  assert.equal(r.data.user.email, email);
  assert.equal(r.data.user.role, "USER");
  assert.ok(shopper.loggedIn, "login cookie set");
  assert.equal(r.data.user.passwordHash, undefined, "password hash never sent");
});
test("TC-AUTH-04 duplicate email is refused", async () => {
  const r = await guest.post("/api/auth/register", { name: "Eval", email, password });
  assert.equal(r.status, 409);
});
test("TC-AUTH-05 wrong password is refused", async () => {
  const r = await guest.post("/api/auth/login", { email, password: "wrong-password" });
  assert.equal(r.status, 401);
});
test("TC-AUTH-06 /me shows the logged-in shopper; guests get null", async () => {
  assert.equal((await shopper.get("/api/auth/me")).data.user.email, email);
  assert.equal((await guest.get("/api/auth/me")).data.user, null);
});
test("TC-AUTH-07 login and logout work", async () => {
  const c = client();
  assert.equal((await c.post("/api/auth/login", { email, password })).status, 200);
  assert.ok(c.loggedIn);
  await c.post("/api/auth/logout");
  assert.equal((await c.get("/api/auth/me")).data.user, null);
});

// ---------- FR02 Catalogue + WoodNest data rules ----------
test("TC-CAT-01 catalogue loads at least 20 products from the database", async () => {
  const r = await guest.get("/api/products");
  assert.equal(r.status, 200);
  S.products = r.data.products;
  assert.ok(S.products.length >= 20, `only ${S.products.length} products`);
});
test("TC-CAT-02 products cover all four rooms", async () => {
  const rooms = new Set(S.products.map((p) => p.room));
  for (const room of ["LIVING", "BEDROOM", "DINING", "STUDY"]) assert.ok(rooms.has(room), `no ${room} products`);
});
test("TC-CAT-03 every product has L x W x H in cm, material, finish and a price", async () => {
  for (const p of S.products) {
    for (const k of ["lengthCm", "widthCm", "heightCm", "price"]) assert.ok(Number.isInteger(p[k]) && p[k] > 0, `${p.slug}.${k}`);
    assert.ok(p.material && p.finish, `${p.slug} material/finish`);
  }
});

// ---------- FR03 Search and filter ----------
test("TC-SRCH-01 search by name", async () => {
  const r = await guest.get("/api/products?q=aranya");
  assert.ok(r.data.products.some((p) => p.slug === "aranya-3-seater-sofa"));
});
test("TC-SRCH-02 filter by room returns only that room", async () => {
  const r = await guest.get("/api/products?room=BEDROOM");
  assert.ok(r.data.products.length > 0);
  assert.ok(r.data.products.every((p) => p.room === "BEDROOM"));
});
test("TC-SRCH-03 filter by category", async () => {
  const r = await guest.get("/api/products?category=Sofa");
  assert.ok(r.data.products.length > 0);
  assert.ok(r.data.products.every((p) => p.category === "Sofa"));
});
test("TC-SRCH-04 filter by price range and sort by price", async () => {
  const r = await guest.get("/api/products?minPrice=10000&maxPrice=20000&sort=price_asc");
  const prices = r.data.products.map((p) => p.price);
  assert.ok(prices.length > 0);
  assert.ok(prices.every((x) => x >= 10000 && x <= 20000));
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
});
test("TC-SRCH-05 search with no match returns an empty list, not an error", async () => {
  const r = await guest.get("/api/products?q=zzqqxx-nothing");
  assert.equal(r.status, 200);
  assert.equal(r.data.products.length, 0);
});
test("TC-SRCH-07 multi-word search matches each word, so 'study table' finds study desks", async () => {
  const r = await guest.get("/api/products?q=study%20table");
  assert.equal(r.status, 200);
  assert.ok(r.data.products.some((p) => p.slug === "lekhan-study-desk"));
  assert.ok(r.data.products.every((p) => p.room === "STUDY"));
});
test("TC-SRCH-08 search words match whole word starts, so 'table' does not return the 'adjustable' chair", async () => {
  const r = await guest.get("/api/products?q=table");
  assert.ok(r.data.products.some((p) => p.slug === "kaveri-coffee-table"));
  assert.ok(!r.data.products.some((p) => p.slug === "dhyan-ergonomic-chair"));
});
test("TC-SRCH-06 filter dropdown values come from the data", async () => {
  const r = await guest.get("/api/products/facets");
  assert.ok(r.data.categories.includes("Sofa"));
  assert.ok(r.data.minPrice > 0 && r.data.maxPrice >= r.data.minPrice);
});

// ---------- FR04 Product details ----------
test("TC-PDP-01 product details include size, material, finish and price", async () => {
  const r = await guest.get("/api/products/chandni-bedside-table");
  assert.equal(r.status, 200);
  const p = r.data.product;
  assert.ok(p.lengthCm && p.widthCm && p.heightCm && p.material && p.finish && p.price);
  S.chandni = p;
});
test("TC-PDP-02 unknown product gives 404", async () => {
  assert.equal((await guest.get("/api/products/no-such-thing")).status, 404);
});

// ---------- Pincodes (WoodNest rule) ----------
test("TC-PIN-01 serviceable pincode shows city and a 5 to 10 day window", async () => {
  const r = await guest.get("/api/pincodes/560110/check");
  assert.equal(r.data.serviceable, true);
  assert.equal(r.data.city, "Bengaluru");
  const today = new Date();
  assert.equal(daysBetween(today, r.data.deliveryFrom), 5);
  assert.equal(daysBetween(today, r.data.deliveryTo), 10);
});
test("TC-PIN-02 invalid pincode is called invalid", async () => {
  const r = await guest.get("/api/pincodes/999999/check");
  assert.equal(r.data.serviceable, false);
  assert.equal(r.data.valid, false);
});
test("TC-PIN-03 real but unserved pincode says we don't deliver there yet", async () => {
  const r = await guest.get("/api/pincodes/792001/check");
  assert.equal(r.data.serviceable, false);
  assert.equal(r.data.valid, true);
  assert.match(r.data.message, /don't deliver/);
});
test("TC-PIN-04 non-numeric input is rejected", async () => {
  const r = await guest.get("/api/pincodes/abc/check");
  assert.ok(r.status === 400 || r.data?.serviceable === false);
});

// ---------- FR05 Cart ----------
test("TC-CART-01 guests cannot use the cart", async () => {
  assert.equal((await guest.get("/api/cart")).status, 401);
});
test("TC-CART-02 add to cart with assembly adds ₹499 per unit", async () => {
  const r = await shopper.post("/api/cart", { productId: S.chandni.id, quantity: 2, assembly: true });
  assert.equal(r.status, 201);
  assert.equal(r.data.count, 2);
  assert.equal(r.data.assemblyFee, 2 * 499);
  assert.equal(r.data.subtotal, 2 * S.chandni.price);
  assert.equal(r.data.total, 2 * S.chandni.price + 998);
  S.itemId = r.data.items[0].id;
});
test("TC-CART-03 cart is saved in the database (a fresh login sees it)", async () => {
  const c = client();
  await c.post("/api/auth/login", { email, password });
  const r = await c.get("/api/cart");
  assert.equal(r.data.count, 2);
});
test("TC-CART-04 change quantity and remove assembly", async () => {
  const r = await shopper.patch(`/api/cart/${S.itemId}`, { quantity: 1, assembly: false });
  assert.equal(r.data.count, 1);
  assert.equal(r.data.assemblyFee, 0);
});
test("TC-CART-05 quantity above the limit is refused", async () => {
  const r = await shopper.patch(`/api/cart/${S.itemId}`, { quantity: 99 });
  assert.equal(r.status, 400);
});
test("TC-CART-06 another shopper cannot change this cart row", async () => {
  await other.post("/api/auth/register", { name: "Other Shopper", email: `other-${RUN}@${EVAL_DOMAIN}`, password });
  await other.patch(`/api/cart/${S.itemId}`, { quantity: 5 });
  assert.equal((await shopper.get("/api/cart")).data.count, 1);
});

// ---------- FR06 Checkout (simulated payment) ----------
test("TC-CHK-01 checkout to an unserved pincode is blocked by the server", async () => {
  const r = await shopper.post("/api/orders/checkout", { ...ADDRESS, pincode: "999999" });
  assert.equal(r.status, 400);
});
test("TC-CHK-02 bad phone number is refused", async () => {
  const r = await shopper.post("/api/orders/checkout", { ...ADDRESS, phone: "12345" });
  assert.equal(r.status, 400);
});
test("TC-CHK-03 failed payment cancels the order and keeps the cart", async () => {
  const c = await shopper.post("/api/orders/checkout", ADDRESS);
  assert.equal(c.status, 201);
  if (c.data.provider !== "SIMULATED") return; // Stripe mode: covered by the manual checklist
  const r = await shopper.post(`/api/orders/${c.data.orderId}/simulate`, { outcome: "failure" });
  assert.equal(r.status, 402);
  assert.equal((await shopper.get("/api/cart")).data.count, 1);
});
test("TC-CHK-04 successful payment places the order, empties the cart and reduces stock", async () => {
  const before = (await guest.get("/api/products/chandni-bedside-table")).data.product.stock;
  const c = await shopper.post("/api/orders/checkout", ADDRESS);
  assert.equal(c.status, 201);
  assert.equal(c.data.provider, "SIMULATED", "live payments must stay simulated");
  const r = await shopper.post(`/api/orders/${c.data.orderId}/simulate`, { outcome: "success" });
  assert.equal(r.status, 200);
  const o = r.data.order;
  assert.equal(o.status, "PLACED");
  assert.match(o.orderNumber, /^WN-\d{8}-/);
  assert.equal(o.total, S.chandni.price);
  assert.equal(daysBetween(o.createdAt, o.expectedDeliveryFrom), 5);
  assert.equal(daysBetween(o.createdAt, o.expectedDeliveryTo), 10);
  assert.equal((await shopper.get("/api/cart")).data.count, 0);
  assert.equal((await guest.get("/api/products/chandni-bedside-table")).data.product.stock, before - 1);
  S.order1 = o.id;
});
test("TC-CHK-05 empty cart cannot check out", async () => {
  assert.equal((await shopper.post("/api/orders/checkout", ADDRESS)).status, 400);
});

// ---------- FR07 Order history ----------
test("TC-ORD-01 shopper sees their own orders (failed attempts hidden)", async () => {
  const r = await shopper.get("/api/orders");
  const ids = r.data.orders.map((o) => o.id);
  assert.ok(ids.includes(S.order1));
  assert.ok(r.data.orders.every((o) => o.status !== "PENDING_PAYMENT"));
});
test("TC-ORD-02 another shopper cannot see this order", async () => {
  assert.equal((await other.get(`/api/orders/${S.order1}`)).status, 404);
  assert.ok(!(await other.get("/api/orders")).data.orders.some((o) => o.id === S.order1));
});
test("TC-ORD-03 shopper can cancel before shipping, and stock goes back", async () => {
  const before = (await guest.get("/api/products/chandni-bedside-table")).data.product.stock;
  const r = await shopper.post(`/api/orders/${S.order1}/cancel`);
  assert.equal(r.data.order.status, "CANCELLED");
  assert.equal((await guest.get("/api/products/chandni-bedside-table")).data.product.stock, before + 1);
});

// ---------- FR08 Admin ----------
const needAdmin = { skip: !ADMIN.email || !ADMIN.password ? "SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set in backend/.env" : false };

test("TC-ADM-01 shoppers and guests are kept out of admin", async () => {
  assert.equal((await shopper.get("/api/admin/stats")).status, 403);
  assert.equal((await guest.get("/api/admin/stats")).status, 401);
});
test("TC-ADM-02 admin logs in and sees the dashboard", needAdmin, async () => {
  assert.equal((await admin.post("/api/auth/login", ADMIN)).status, 200);
  assert.equal((await admin.get("/api/admin/stats")).status, 200);
});
test("TC-ADM-03 admin adds a product and it appears in the catalogue", needAdmin, async () => {
  const r = await admin.post("/api/admin/products", {
    name: `Eval Test Stool ${RUN}`, slug: `eval-test-stool-${RUN}`, description: "A small stool made only for automated tests.",
    room: "STUDY", category: "Storage", lengthCm: 40, widthCm: 40, heightCm: 45, material: "Pine wood", finish: "White wash", price: 1999, stock: 5,
  });
  assert.equal(r.status, 201);
  S.newProduct = r.data.product;
  assert.equal((await guest.get(`/api/products/eval-test-stool-${RUN}`)).status, 200);
});
test("TC-ADM-04 admin edits the product (price and stock)", needAdmin, async () => {
  const r = await admin.patch(`/api/admin/products/${S.newProduct.id}`, { price: 2499, stock: 7 });
  assert.equal(r.status, 200);
  const p = (await guest.get(`/api/products/eval-test-stool-${RUN}`)).data.product;
  assert.equal(p.price, 2499);
  assert.equal(p.stock, 7);
});
test("TC-ADM-05 admin hides the product and shoppers no longer see it", needAdmin, async () => {
  await admin.patch(`/api/admin/products/${S.newProduct.id}`, { isActive: false });
  assert.equal((await guest.get(`/api/products/eval-test-stool-${RUN}`)).status, 404);
});
test("TC-ADM-06 admin product form validates input", needAdmin, async () => {
  const r = await admin.post("/api/admin/products", { name: "x", room: "GARDEN", price: -1 });
  assert.equal(r.status, 400);
});
test("TC-ADM-07 at least 15 serviceable pincodes are active", needAdmin, async () => {
  const r = await admin.get("/api/admin/pincodes");
  assert.ok(r.data.pincodes.filter((p) => p.active).length >= 15);
});
test("TC-ADM-08 order lifecycle: ship, deliver, shopper returns, admin approves", needAdmin, async () => {
  await shopper.post("/api/cart", { productId: S.chandni.id, quantity: 1 });
  const c = await shopper.post("/api/orders/checkout", ADDRESS);
  await shopper.post(`/api/orders/${c.data.orderId}/simulate`, { outcome: "success" });
  const id = c.data.orderId;
  assert.equal((await admin.patch(`/api/admin/orders/${id}`, { status: "DELIVERED" })).status, 400, "cannot skip SHIPPED");
  assert.equal((await admin.patch(`/api/admin/orders/${id}`, { status: "SHIPPED" })).data.order.status, "SHIPPED");
  assert.equal((await shopper.post(`/api/orders/${id}/cancel`)).status, 400, "cannot cancel once shipped");
  assert.equal((await admin.patch(`/api/admin/orders/${id}`, { status: "DELIVERED" })).data.order.status, "DELIVERED");
  const ret = await shopper.post(`/api/orders/${id}/return`, { reason: "Automated test return" });
  assert.equal(ret.status, 201);
  const rr = (await admin.get("/api/admin/returns")).data.returns.find((x) => x.orderId === id);
  assert.ok(rr, "return visible to admin");
  assert.equal((await admin.patch(`/api/admin/returns/${rr.id}`, { status: "APPROVED" })).status, 200);
});

// ---------- Extras ----------
test("TC-WISH-01 wishlist add, list and remove", async () => {
  assert.ok([200, 201].includes((await shopper.post(`/api/wishlist/${S.chandni.id}`)).status));
  const list = (await shopper.get("/api/wishlist")).data;
  assert.ok(JSON.stringify(list).includes(S.chandni.id));
  assert.equal((await shopper.del(`/api/wishlist/${S.chandni.id}`)).status, 200);
});
test("TC-REV-01 product reviews load", async () => {
  const r = await guest.get("/api/products/aranya-3-seater-sofa/reviews");
  assert.equal(r.status, 200);
});
test("TC-RAG-01 Room Helper picks fit the budget and the room", async () => {
  const r = await guest.post("/api/room-helper", { room: "LIVING", lengthCm: 400, widthCm: 350, style: "warm wooden minimal", budget: 80000 });
  assert.equal(r.status, 200);
  assert.ok(r.data.picks.length > 0, "no picks");
  assert.ok(r.data.total <= 80000);
  assert.ok(r.data.picks.every((p) => (p.product ?? p).room === undefined || (p.product ?? p).room === "LIVING"));
});
test("TC-RAG-02 Room Helper rejects a room that is too small", async () => {
  const r = await guest.post("/api/room-helper", { room: "LIVING", lengthCm: 50, widthCm: 50, style: "any", budget: 50000 });
  assert.equal(r.status, 400);
});
test("TC-AST-01 assistant: opening a product gives pairings and care tips", async () => {
  const r = await guest.get("/api/assistant/product/nidra-queen-bed-with-storage");
  assert.ok(r.data.products.length > 0);
  assert.ok(r.data.care.length > 0);
});
test("TC-AST-02 assistant answers care questions from the knowledge base", async () => {
  const r = await guest.post("/api/assistant/chat", { message: "how do I care for teak?" });
  assert.ok(r.data.sources.some((s) => s.id === "care-teak"));
});
test("TC-AST-03 assistant checks pincodes and finds products by budget", async () => {
  const pin = await guest.post("/api/assistant/chat", { message: "do you deliver to 560110?" });
  assert.match(pin.data.reply, /Bengaluru/);
  const search = await guest.post("/api/assistant/chat", { message: "sofas under 45k" });
  assert.ok(search.data.products.length > 0 && search.data.products.every((p) => p.price <= 45000));
});
test("TC-COL-01 five themed collections, every product in at least one", async () => {
  const r = await guest.get("/api/products/collections");
  assert.equal(r.data.collections.length, 5);
  const inSome = new Set(r.data.collections.flatMap((c) => c.slugs));
  const missing = S.products.filter((p) => !inSome.has(p.slug)).map((p) => p.slug);
  assert.deepEqual(missing, []);
  const chess = await guest.get("/api/products?collection=chess");
  assert.ok(chess.data.products.some((p) => p.slug === "shatranj-chess-coffee-table"));
});
