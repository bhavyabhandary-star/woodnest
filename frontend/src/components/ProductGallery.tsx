"use client";

/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { useState } from "react";
import { viewerInfo } from "./room3d/viewerInfo";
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
  const info = viewerInfo(p);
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
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-[#f3ede4]">
          <ProductViewer3D product={p} open={open3d} showSize={showSize} view={view} />
          <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] text-muted">Drag to turn · scroll to zoom</p>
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
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-alt">
        <button
          type="button"
          onClick={() => setShowSize((v) => !v)}
          className="absolute inset-0 h-full w-full cursor-zoom-in"
          aria-label={showSize ? "Hide measurements" : "Show measurements"}
          aria-pressed={showSize}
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
      <p className="text-xs text-muted">
        {is3d
          ? "The 3D model is drawn to this product's exact size and finish."
          : `Tap the picture to see its measurements.${info.has3d ? " Try the 3D view to open it up and turn it around." : ""} Product photos are AI-generated from the listed size and finish.`}
      </p>
    </div>
  );
}
