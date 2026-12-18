"use client";
// Showroom scroll story: a sticky 3D chair behind five text beats.
// Scroll position becomes a 0..1 progress value that drives the chair's pose (see story.ts).
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChairFallback } from "./ChairFallback";
import { beatAt } from "./story";

// The 3D canvas loads only in the browser and only on this page; the drawing shows until then.
const LoungeChair3D = dynamic(() => import("./LoungeChair3D"), {
  ssr: false,
  loading: () => <ChairFallback className="mx-auto h-[46vh] w-auto opacity-80" />,
});

type Product = { name: string; description: string; lengthCm: number; widthCm: number; heightCm: number; material: string; finish: string; price: number };
const SLUG = "neem-lounge-armchair";
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function useMediaQuery(q: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [q]);
  return match;
}

export function ShowroomStory() {
  const outer = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [beat, setBeat] = useState(0);
  const [gl, setGl] = useState<boolean | null>(null);
  const [p, setP] = useState<Product | null>(null);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    setGl(hasWebGL());
    fetch(`/api/products/${SLUG}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.product && setP(d.product))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = outer.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const v = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      progress.current = v;
      setBeat(beatAt(v));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const size = p ? `${p.lengthCm} × ${p.widthCm} × ${p.heightCm} cm` : "78 × 80 × 88 cm";
  const price = p ? inr(p.price) : null;
  const cta = (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <Link href={`/products/${SLUG}`} className="rounded-full bg-[#F2A65A] px-6 py-3 text-sm font-semibold text-[#0B0C10] transition hover:bg-[#f6b878] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A65A]">
        View the chair{price ? ` · ${price}` : ""}
      </Link>
      <Link href="/design-room" className="rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white/85 transition hover:border-[#F2A65A] hover:text-white">
        Try it in Design Your Room
      </Link>
    </div>
  );

  const beats: { side: "left" | "right" | "center"; kicker: string; title: string; body: React.ReactNode }[] = [
    {
      side: "left",
      kicker: "WoodNest Showroom",
      title: p?.name ?? "Neem Lounge Armchair",
      body: (
        <>
          <p>{p?.description ?? "A low, relaxed armchair with angled arms and a woven-back look. Great as a reading corner chair."}</p>
          {cta}
        </>
      ),
    },
    {
      side: "right",
      kicker: "Side profile",
      title: size,
      body: (
        <>
          <p>Length × width × height, in centimetres, exactly as listed. A low seat and angled arms give it a relaxed lean.</p>
          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[["Length", p?.lengthCm ?? 78], ["Width", p?.widthCm ?? 80], ["Height", p?.heightCm ?? 88]].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-3">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-white/50">{k}</dt>
                <dd className="font-display text-xl text-white">{v} cm</dd>
              </div>
            ))}
          </dl>
        </>
      ),
    },
    {
      side: "left",
      kicker: "Taken apart",
      title: "What it's made of",
      body: (
        <ul className="space-y-2">
          <li><span className="text-[#F2A65A]">Frame</span> · {p?.material ?? "Mango wood"}, {(p?.finish ?? "Natural oil").toLowerCase()} finish</li>
          <li><span className="text-[#F2A65A]">Back</span> · woven-back look</li>
          <li><span className="text-[#F2A65A]">Seat</span> · cushion on wooden rails</li>
          <li><span className="text-[#F2A65A]">Pillow</span> · loose back pillow</li>
          <li className="pt-1 text-xs text-white/45">Parts shown as modelled in our 3D view, for illustration.</li>
        </ul>
      ),
    },
    {
      side: "right",
      kicker: "Put back together",
      title: "Assembled at your door",
      body: <p>Add assembly for ₹499 per item at checkout and our team puts it together at your home. Delivery in 5 to 10 days to serviceable pincodes; check yours on the product page.</p>,
    },
    {
      side: "center",
      kicker: "Your reading corner",
      title: "Make it yours",
      body: (
        <>
          <p>See it at full size in the shop, or place it in a 3D copy of your living room.</p>
          <div className="flex justify-center">{cta}</div>
        </>
      ),
    },
  ];

  const still = gl === false || reduced;

  return (
    <div className="showroom-bleed font-body relative -my-8 ml-[calc(50%-50vw)] w-screen bg-[#0B0C10] text-white">
      <div ref={outer} className="relative">
        {/* sticky stage */}
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden" aria-hidden="true">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_60%,rgba(242,166,90,0.10),transparent_70%)]" />
          {gl === null ? null : still && gl === false ? (
            <div className="flex h-full items-center justify-center">
              <ChairFallback className="h-[46vh] w-auto" />
            </div>
          ) : (
            <LoungeChair3D progress={progress} reduced={reduced} />
          )}
          {/* progress rail */}
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
            {beats.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === beat ? "w-8 bg-[#F2A65A]" : "w-3 bg-white/20"}`} />
            ))}
          </div>
        </div>

        {/* text beats, scrolling over the stage */}
        <div className="relative -mt-[100svh]">
          {beats.map((b, i) => (
            <section
              key={i}
              aria-label={b.kicker}
              className={`flex min-h-[100svh] items-end px-5 pb-16 sm:px-10 md:pb-0 ${b.side === "center" ? "justify-center md:items-end md:pb-24" : `md:items-center ${b.side === "right" ? "md:justify-end" : "md:justify-start"}`}`}
            >
              <div
                className={`max-w-md rounded-2xl border border-white/10 bg-[#0B0C10]/70 p-6 backdrop-blur-sm sm:p-8 md:bg-[#0B0C10]/40 ${b.side === "center" ? "text-center" : ""} ${
                  reduced ? "" : "transition-all duration-700 ease-out"
                } ${i === beat ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
              >
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#F2A65A]">{b.kicker}</p>
                {i === 0 ? (
                  <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">{b.title}</h1>
                ) : (
                  <h2 className="font-display mt-3 text-3xl leading-tight sm:text-4xl">{b.title}</h2>
                )}
                <div className="mt-4 text-[15px] leading-relaxed text-white/75">{b.body}</div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
