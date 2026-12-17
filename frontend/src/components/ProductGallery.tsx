"use client";

/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { viewerInfo } from "./room3d/viewerInfo";
import { WOOD_FINISHES, fabricsFor, swapOptions, type FabricChoice } from "./room3d/finishes";
import type { Product } from "@/lib/types";
import { ProductImage, productPhotos } from "./ProductImage";

const ProductViewer3D = dynamic(() => import("./room3d/ProductViewer3D"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-muted">Loading 3D view…</div>,
});

// Second photos that show the piece opened up, and what the button says.
const OPEN_VIEWS: Record<string, [string, string]> = {
  "almira-3-door-wardrobe": ["Open the doors", "Close the doors"],
  "chandni-bedside-table": ["Open the drawer", "Close the drawer"],
  "nidra-queen-bed-with-storage": ["Lift the storage", "Close the storage"],
  "roop-dresser-with-mirror": ["Open the drawers", "Close the drawers"],
};

/** Dimension lines drawn over the picture: length along the bottom, height up the side, depth as a tag. */
function SizeOverlay() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <marker id="wn-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#fff" />
        </marker>
      </defs>
      <rect width="400" height="300" fill="rgba(31,27,22,0.28)" className="wn-fade" />
      <line x1="40" y1="250" x2="330" y2="250" stroke="#fff" strokeWidth="2" markerStart="url(#wn-arrow)" markerEnd="url(#wn-arrow)" className="wn-draw" vectorEffect="non-scaling-stroke" />
      <line x1="372" y1="40" x2="372" y2="240" stroke="#fff" strokeWidth="2" markerStart="url(#wn-arrow)" markerEnd="url(#wn-arrow)" className="wn-draw wn-delay" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function SizeLabels({ p }: { p: Product }) {
  const chip = "rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-ink shadow-pop tabular-nums";
  return (
    <div className="pointer-events-none absolute inset-0">
      <span className={`wn-pop absolute bottom-[20%] left-1/2 -translate-x-1/2 ${chip}`}>Length {p.lengthCm} cm</span>
      <span className={`wn-pop wn-delay absolute right-[9%] top-1/2 -translate-y-1/2 ${chip}`}>Height {p.heightCm} cm</span>
      <span className={`wn-pop wn-delay2 absolute left-4 top-4 ${chip}`}>Depth {p.widthCm} cm</span>
    </div>
  );
}

export function ProductGallery({ product: p }: { product: Product }) {
  const photos = productPhotos(p.slug);
  const [index, setIndex] = useState(0);
  const [showSize, setShowSize] = useState(false);
  const [mode, setMode] = useState<"photo" | "3d">("photo");
  const [open3d, setOpen3d] = useState(false);
  const [view, setView] = useState<"overview" | "closeup">("overview");
  const [spin, setSpin] = useState(false);
  const [finish, setFinish] = useState<string | null>(null); // null: the listing's own finish
  const [fabric, setFabric] = useState<FabricChoice | null>(null);
  const FABRICS = fabricsFor(p);
  const swaps = swapOptions(p.category);
  const listingFinish = WOOD_FINISHES.find((f) => f.name.toLowerCase() === p.finish.trim().toLowerCase());
  const shownFinish = finish ?? listingFinish?.name ?? p.finish;
  const slugOf = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
  // A real photo of the chosen finish or fabric, if one has been made: <slug>--<finish>.jpg
  const variantPhoto =
    (fabric && productPhotos(`${p.slug}--${slugOf(fabric.name)}`)[0]) ||
    (finish && finish !== listingFinish?.name && productPhotos(`${p.slug}--${slugOf(finish)}`)[0]) ||
    null;

  /** Pick a finish or fabric: the 3D model morphs to it; the photo swaps if a real one exists, otherwise we go to 3D. */
  const choose = (next: { finish?: string | null; fabric?: FabricChoice | null }) => {
    const nf = next.finish !== undefined ? next.finish : finish;
    const nfab = next.fabric !== undefined ? next.fabric : fabric;
    setFinish(nf);
    setFabric(nfab);
    const isDefault = (!nf || nf === listingFinish?.name) && (!nfab || nfab.name === FABRICS[0].name);
    const hasPhoto =
      (nfab && productPhotos(`${p.slug}--${slugOf(nfab.name)}`).length > 0) ||
      (nf && productPhotos(`${p.slug}--${slugOf(nf)}`).length > 0);
    if (!isDefault && !hasPhoto && info.has3d && mode === "photo") {
      stopShow();
      setShowSize(false);
      setOpen3d(false);
      setView("overview");
      setMode("3d");
    }
  };
  const timers = useRef<number[]>([]);
  const info = viewerInfo(p);

  const stopShow = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setSpin(false);
  };
  useEffect(() => stopShow, []);

  /** Click on the photo: switch to the 3D model and play a short show. Open it up, draw its size, then spin it slowly. */
  const playShow = () => {
    stopShow();
    setMode("3d");
    setShowSize(false);
    setOpen3d(false);
    setView("overview");
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    if (info.openLabels) {
      at(900, () => setOpen3d(true));
      at(2400, () => setShowSize(true));
      at(4200, () => setSpin(true));
      at(9500, () => setSpin(false));
    } else {
      at(700, () => setShowSize(true));
      at(1600, () => setSpin(true));
      at(7500, () => setSpin(false));
    }
  };
  const open = OPEN_VIEWS[p.slug];
  const canOpen = Boolean(open && photos.length > 1);
  const is3d = mode === "3d";
  const pill = "rounded-full px-3 py-1.5 text-xs font-medium shadow-pop transition-colors";
  const idle = `${pill} bg-surface/95 hover:bg-surface`;
  const on = `${pill} bg-primary text-white`;

  return (
    <div className="space-y-3">
      {info.has3d && (
        <div className="inline-flex rounded-full border border-line bg-surface p-1 text-sm" role="tablist" aria-label="View">
          {(["photo", "3d"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                stopShow();
                setMode(m);
                setShowSize(false);
                setOpen3d(false);
                setView("overview");
              }}
              className={`rounded-full px-4 py-1 font-medium ${mode === m ? "bg-primary text-white" : "text-muted hover:text-ink"}`}
            >
              {m === "photo" ? "Photo" : "3D view"}
            </button>
          ))}
        </div>
      )}
      {is3d ? (
        <div data-fly-source className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-[#f3ede4]">
          <div className="h-full w-full" onPointerDown={stopShow}>
            <ProductViewer3D product={p} open={open3d} showSize={showSize} view={view} spin={spin} finish={shownFinish} fabric={fabric} />
          </div>
          <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] text-muted">Drag to turn · scroll to zoom</p>
          <button type="button" onClick={playShow} className="absolute right-3 top-3 rounded-full bg-surface/95 px-3 py-1 text-xs font-medium shadow-pop hover:bg-surface">▶ Replay</button>
        </div>
      ) : null}
      {is3d && (
          <div className="flex flex-wrap gap-2">
            {info.openLabels && (
              <button type="button" onClick={() => setOpen3d((v) => !v)} className={open3d ? on : idle}>
                {open3d ? info.openLabels[1] : info.openLabels[0]}
              </button>
            )}
            <button type="button" onClick={() => setShowSize((v) => !v)} className={showSize ? on : idle}>
              📏 {showSize ? "Hide size" : "Show size"}
            </button>
            <button type="button" onClick={() => setView((v) => (v === "overview" ? "closeup" : "overview"))} className={view === "closeup" ? on : idle}>
              🔍 {view === "closeup" ? "Full view" : "Close-up"}
            </button>
          </div>
      )}
      {!is3d && (
      <div data-fly-source className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-alt">
        <button
          type="button"
          onClick={() => (info.has3d ? playShow() : setShowSize((v) => !v))}
          className="group absolute inset-0 h-full w-full cursor-pointer"
          aria-label={info.has3d ? "Play the 3D view: open it up and show its size" : showSize ? "Hide measurements" : "Show measurements"}
        >
          {photos.length > 0 && !p.imageUrl ? (
            photos.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={i === 0 ? p.name : `${p.name}, view ${i + 1}`}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${i === index ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"}`}
              />
            ))
          ) : (
            <ProductImage product={p} />
          )}
        </button>
        {variantPhoto && (
          <img key={variantPhoto} src={variantPhoto} alt={`${p.name} in ${fabric?.name ?? finish}`} className="wn-fade pointer-events-none absolute inset-0 h-full w-full object-cover" />
        )}
        {info.has3d && !showSize && (
          <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-pop">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-primary" /></span>
            Tap to see it open in 3D
          </span>
        )}
        {showSize && (
          <>
            <SizeOverlay />
            <SizeLabels p={p} />
          </>
        )}
        <div className="absolute bottom-3 right-3 flex gap-2">
          {canOpen && (
            <button
              type="button"
              onClick={() => setIndex((i) => (i === 0 ? 1 : 0))}
              className="rounded-full bg-surface/95 px-3 py-1.5 text-xs font-medium shadow-pop hover:bg-surface"
            >
              {index === 0 ? open![0] : open![1]}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowSize((v) => !v)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium shadow-pop ${showSize ? "bg-primary text-white" : "bg-surface/95 hover:bg-surface"}`}
          >
            📏 {showSize ? "Hide size" : "Show size"}
          </button>
        </div>
      </div>
      )}
      {!is3d && photos.length > 1 && !p.imageUrl && (
        <div className="flex gap-2">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              className={`h-16 w-20 overflow-hidden rounded-md border-2 ${i === index ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
              aria-label={`Show view ${i + 1}`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {info.has3d && (swaps.wood || swaps.fabric) && (
        <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
          {swaps.wood && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-16 text-xs font-medium text-muted">Wood</span>
              {WOOD_FINISHES.map((f) => {
                const active = shownFinish.toLowerCase() === f.name.toLowerCase();
                return (
                  <button
                    key={f.name}
                    type="button"
                    title={f.name === listingFinish?.name ? `${f.label} (this listing)` : f.label}
                    aria-label={`Preview in ${f.label}`}
                    aria-pressed={active}
                    onClick={() => choose({ finish: f.name })}
                    className={`group flex items-center gap-1.5 rounded-full border px-1.5 py-1 pr-2.5 text-xs transition ${active ? "border-primary bg-surface-alt font-medium" : "border-line hover:border-accent"}`}
                  >
                    <span className="h-5 w-5 rounded-full border border-black/10 shadow-inner" style={{ background: `linear-gradient(135deg, ${f.colour}, ${f.colour}cc 60%, #00000022)` }} />
                    {f.label}
                  </button>
                );
              })}
            </div>
          )}
          {swaps.fabric && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-16 text-xs font-medium text-muted">Fabric</span>
              {FABRICS.map((f) => {
                const active = (fabric?.name ?? FABRICS[0].name) === f.name;
                return (
                  <button
                    key={f.name}
                    type="button"
                    aria-label={`Preview in ${f.name} fabric`}
                    aria-pressed={active}
                    onClick={() => choose({ fabric: f.name === FABRICS[0].name ? null : f })}
                    className={`flex items-center gap-1.5 rounded-full border px-1.5 py-1 pr-2.5 text-xs transition ${active ? "border-primary bg-surface-alt font-medium" : "border-line hover:border-accent"}`}
                  >
                    <span className="h-5 w-5 rounded-full border border-black/10" style={{ background: f.main }} />
                    {f.name}
                  </button>
                );
              })}
            </div>
          )}
          <p className="text-[11px] text-muted">
            Preview only: this listing is made in {p.finish.toLowerCase()}{swaps.fabric ? ` with ${FABRICS[0].name.toLowerCase()}` : ""}. Other options are shown on the 3D model.
          </p>
        </div>
      )}
      <p className="text-xs text-muted">
        {is3d
          ? "The 3D model is drawn to this product's exact size and finish."
          : `${info.has3d ? "Tap the picture to see it in 3D at its real size." : "Tap the picture to see its measurements."} Product photos are AI-generated from the listed size and finish.`}
      </p>
    </div>
  );
}
