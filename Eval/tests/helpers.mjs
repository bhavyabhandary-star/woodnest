// Small helpers shared by the eval tests: a fetch wrapper with its own cookie (one per "browser"),
// and settings read from the environment. No extra packages needed (Node 20+).
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Admin login comes from backend/.env (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD). Never printed.
const envFile = fileURLToPath(new URL("../../backend/.env", import.meta.url));
if (existsSync(envFile)) {
  try {
    process.loadEnvFile(envFile);
  } catch {}
}

export const API = (process.env.EVAL_API_URL ?? "http://localhost:4000").replace(/\/$/, "");
export const WEB = (process.env.EVAL_WEB_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const ADMIN = { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD };
// Test shoppers use this domain so the cleanup script can find and remove them.
export const EVAL_DOMAIN = "woodnest-eval.test";
export const RUN = Date.now().toString(36);

export function client() {
  let cookie = "";
  async function call(method, path, body) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.getSetCookie?.() ?? [];
    for (const c of set) {
      const [pair] = c.split(";");
      if (pair.startsWith("wn_token=")) cookie = pair.endsWith("=") ? "" : pair;
    }
    let data = null;
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { status: res.status, data };
  }
  return {
    get: (p) => call("GET", p),
    post: (p, b) => call("POST", p, b ?? {}),
    patch: (p, b) => call("PATCH", p, b ?? {}),
    del: (p) => call("DELETE", p),
    get loggedIn() {
      return Boolean(cookie);
    },
  };
}

export const daysBetween = (a, b) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);

export const ADDRESS = { fullName: "Eval Shopper", phone: "9876543210", addressLine: "12 Test Lane, Whitefield", city: "Bengaluru", pincode: "560066" };
