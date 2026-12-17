"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { flyToCart } from "@/lib/flyToCart";
import type { Cart } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { productPhotos } from "./ProductImage";

type Card = { slug: string; name: string; price: number; category: string; finish: string; lengthCm: number; widthCm: number; heightCm: number; imageUrl: string | null; reason?: string };
type Reply = { reply: string; products: Card[]; sources: { id: string; title: string }[]; suggestions: string[]; ai: boolean; care?: { title: string; text: string }[] };
type Msg = { from: "me" | "bot"; text: string; products?: Card[]; sources?: { title: string }[]; care?: { title: string; text: string }[]; ai?: boolean };

const WELCOME: Msg = {
  from: "bot",
  text: "Hi! I'm the WoodNest assistant. Ask me about furniture care, delivery, assembly or returns, or tell me what you're looking for.",
};
const START_CHIPS = ["What goes with my cart?", "How do I care for sheesham?", "Sofas under ₹45,000", "Do you deliver to 560110?"];

function ProductCardMini({ c, onAdd }: { c: Card; onAdd: (c: Card, el: HTMLElement | null) => void }) {
  const img = c.imageUrl || productPhotos(c.slug)[0];
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="flex gap-2.5 rounded-lg border border-line bg-surface p-2">
      <div ref={ref} className="h-14 w-16 shrink-0 overflow-hidden rounded-md bg-surface-alt">{img && <img src={img} alt="" className="h-full w-full object-cover" />}</div>
      <div className="min-w-0 flex-1 text-xs">
        <Link href={`/products/${c.slug}`} className="block truncate font-medium hover:text-primary">{c.name}</Link>
        <p className="text-muted">{formatPrice(c.price)} · {c.lengthCm}×{c.widthCm}×{c.heightCm} cm</p>
        {c.reason && <p className="text-[11px] text-accent">{c.reason}</p>}
      </div>
      <button type="button" onClick={() => onAdd(c, ref.current)} className="self-center rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90" aria-label={`Add ${c.name} to cart`}>
        + Add
      </button>
    </div>
  );
}

export function ShopAssistant() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, setCartCount, toast } = useAuth();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([WELCOME]);
  const [chips, setChips] = useState<string[]>(START_CHIPS);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [teaser, setTeaser] = useState<Reply | null>(null);
  const [teaserFor, setTeaserFor] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const slug = pathname?.startsWith("/products/") ? pathname.split("/")[2] : undefined;
  const hidden = pathname?.startsWith("/admin");

  // When a shopper opens a product, the assistant offers pairings and care tips for it.
  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    const t = window.setTimeout(() => {
      api<Reply>(`/assistant/product/${slug}`)
        .then((r) => {
          if (cancelled) return;
          setTeaser(r);
          setTeaserFor(slug);
          setMsgs((cur) => [...cur.filter((m) => m !== WELCOME), { from: "bot", text: r.reply, products: r.products, care: r.care, sources: r.sources }]);
          setChips(r.suggestions);
        })
        .catch(() => {});
    }, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [slug]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setMsgs((m) => [...m, { from: "me", text: message }]);
    setBusy(true);
    try {
      const r = await api<Reply>("/assistant/chat", { method: "POST", body: { message, slug } });
      setMsgs((m) => [...m, { from: "bot", text: r.reply, products: r.products, sources: r.sources, ai: r.ai }]);
      setChips(r.suggestions);
    } catch {
      setMsgs((m) => [...m, { from: "bot", text: "Sorry, I couldn't reach the shop just now. Please try again in a moment." }]);
    } finally {
      setBusy(false);
    }
  }

  async function add(c: Card, el: HTMLElement | null) {
    if (!user) {
      router.push(`/login?next=/products/${c.slug}`);
      return;
    }
    try {
      const full = await api<{ product: { id: string } }>(`/products/${c.slug}`);
      const cart = await api<Cart>("/cart", { method: "POST", body: { productId: full.product.id, quantity: 1, assembly: false } });
      flyToCart(el, c.imageUrl || productPhotos(c.slug)[0] || null, `+ ${formatPrice(c.price)}`);
      window.setTimeout(() => setCartCount(cart.count), 850);
      toast(`Added ${c.name} to your cart`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) router.push(`/login?next=/products/${c.slug}`);
      else toast((e as Error).message, "error");
    }
  }

  if (hidden) return null;
  const showTeaser = !open && teaser && teaserFor === slug && teaser.products.length > 0;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="wn-pop-now flex h-[min(560px,calc(100vh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-pop" role="dialog" aria-label="WoodNest assistant">
          <div className="flex items-center justify-between border-b border-line bg-primary px-4 py-3 text-white">
            <div>
              <p className="font-display text-lg leading-tight">WoodNest assistant</p>
              <p className="text-[11px] opacity-80">Care tips, delivery, assembly and picks</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full px-2 py-1 text-lg leading-none hover:bg-white/15" aria-label="Close assistant">×</button>
          </div>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-surface-alt/40 p-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "me" ? "flex justify-end" : "space-y-2"}>
                <div className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm ${m.from === "me" ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-line bg-surface"}`}>{m.text}</div>
                {m.products && m.products.length > 0 && (
                  <div className="space-y-1.5">
                    {m.products.map((c) => (
                      <ProductCardMini key={c.slug} c={c} onAdd={add} />
                    ))}
                  </div>
                )}
                {m.care && m.care.length > 0 && (
                  <div className="space-y-1.5">
                    {m.care.map((c) => (
                      <details key={c.title} className="rounded-lg border border-line bg-surface px-3 py-2 text-xs">
                        <summary className="cursor-pointer font-medium">🧴 {c.title}</summary>
                        <p className="mt-1.5 text-muted">{c.text}</p>
                      </details>
                    ))}
                  </div>
                )}
                {m.from === "bot" && m.sources && m.sources.length > 0 && !m.care && (
                  <p className="text-[10px] text-muted">From our notes: {m.sources.map((s) => s.title).join(" · ")}{m.ai ? " · worded by AI" : ""}</p>
                )}
              </div>
            ))}
            {busy && <div className="w-14 rounded-2xl border border-line bg-surface px-3 py-2 text-sm text-muted"><span className="animate-pulse">•••</span></div>}
          </div>
          <div className="flex gap-1.5 overflow-x-auto border-t border-line px-3 py-2">
            {chips.map((c) => (
              <button key={c} type="button" onClick={() => send(c)} className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[11px] hover:border-accent">
                {c}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-line p-3"
          >
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Ask about care, delivery, sofas under ₹40k…" className="min-w-0 flex-1 rounded-full border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent" aria-label="Your question" />
            <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-primary px-4 text-sm font-medium text-white disabled:opacity-50">Send</button>
          </form>
        </div>
      )}
      {showTeaser && (
        <button type="button" onClick={() => setOpen(true)} className="wn-pop-now max-w-[300px] rounded-2xl rounded-br-sm border border-line bg-surface p-3 text-left shadow-pop hover:border-accent">
          <p className="text-xs font-medium">Goes well with this:</p>
          <div className="mt-1.5 flex -space-x-2">
            {teaser.products.slice(0, 3).map((c) => {
              const img = c.imageUrl || productPhotos(c.slug)[0];
              return <span key={c.slug} className="h-9 w-9 overflow-hidden rounded-full border-2 border-surface bg-surface-alt">{img && <img src={img} alt="" className="h-full w-full object-cover" />}</span>;
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-muted">{teaser.products.map((p) => p.name.split(" ")[0]).join(", ")} · plus care tips →</p>
        </button>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-white shadow-pop transition hover:scale-105"
        aria-expanded={open}
      >
        <span aria-hidden>{open ? "×" : "💬"}</span> {open ? "Close" : "Ask WoodNest"}
      </button>
    </div>
  );
}
