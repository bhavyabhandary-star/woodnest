"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import type { Product } from "@/lib/types";
import { ProductImage, productPhotos } from "./ProductImage";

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
  const open = OPEN_VIEWS[p.slug];
  const canOpen = Boolean(open && photos.length > 1);

  return (
    <div className="space-y-3">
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
      {photos.length > 1 && !p.imageUrl && (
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
      <p className="text-xs text-muted">Tap the picture to see its measurements. Product photos are AI-generated from the listed size and finish.</p>
    </div>
  );
}
