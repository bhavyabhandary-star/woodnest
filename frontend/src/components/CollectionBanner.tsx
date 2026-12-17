import type { Collection } from "@/lib/collections";

/** Decorative pattern for each theme, drawn in SVG so it needs no image files. */
function Motif({ k }: { k: string }) {
  switch (k) {
    case "chess":
      return (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden>
          {Array.from({ length: 64 }, (_, i) => {
            const x = i % 8, y = Math.floor(i / 8);
            return (x + y) % 2 ? <rect key={i} x={x * 20} y={y * 20} width="20" height="20" fill="currentColor" /> : null;
          })}
        </svg>
      );
    case "traveller":
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M10 100 C 50 20, 90 110, 130 50 S 185 30, 190 15" strokeDasharray="5 6" />
          <circle cx="10" cy="100" r="4" fill="currentColor" />
          <path d="M184 8 l6 7 l-9 2 z" fill="currentColor" />
          <circle cx="160" cy="85" r="22" />
          <path d="M160 63 v44 M138 85 h44" />
          <path d="M160 70 l5 15 l-5 15 l-5 -15 z" fill="currentColor" />
        </svg>
      );
    case "wizards-library":
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden fill="currentColor">
          {[[20, 20, 3], [60, 45, 2], [110, 15, 2.5], [150, 50, 3], [185, 22, 2], [90, 80, 2], [35, 90, 2.5], [170, 95, 2]].map(([x, y, r], i) => (
            <path key={i} d={`M${x} ${y - r * 3} L${x + r} ${y - r} L${x + r * 3} ${y} L${x + r} ${y + r} L${x} ${y + r * 3} L${x - r} ${y + r} L${x - r * 3} ${y} L${x - r} ${y - r} Z`} />
          ))}
          <path d="M140 30 a18 18 0 1 0 14 30 a14 14 0 1 1 -14 -30 z" />
        </svg>
      );
    case "artist":
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
          <circle cx="40" cy="40" r="22" fill="#d0705a" opacity=".55" />
          <circle cx="80" cy="85" r="16" fill="#3f6f8a" opacity=".45" />
          <circle cx="130" cy="35" r="18" fill="#e3b341" opacity=".6" />
          <circle cx="170" cy="90" r="20" fill="#5f8a5a" opacity=".45" />
          <path d="M20 110 C 70 70, 120 120, 190 60" stroke="#2b1d14" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.2">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${100 - 20 - i * 18} 120 L100 ${30 - i * 8} L${100 + 20 + i * 18} 120`} />
          ))}
          <circle cx="100" cy="20" r="6" fill="currentColor" />
          <path d="M0 115 H200 M0 108 H200" />
        </svg>
      );
  }
}

export function CollectionBanner({ c, size = "lg", count, fromPrice }: { c: Collection; size?: "lg" | "sm"; count?: number; fromPrice?: string | null }) {
  const big = size === "lg";
  return (
    <div className={`relative overflow-hidden rounded-2xl ${big ? "p-8 md:p-10" : "p-5"}`} style={{ background: c.bg, color: c.ink }}>
      <div className={`pointer-events-none absolute inset-y-0 right-0 ${big ? "w-1/2" : "w-2/3"} opacity-20`}>
        <Motif k={c.key} />
      </div>
      <div className="relative">
        <p className={big ? "text-4xl" : "text-2xl"} aria-hidden>{c.icon}</p>
        <p className={`font-display ${big ? "mt-2 text-4xl md:text-5xl" : "mt-1 text-2xl"}`}>{c.name}</p>
        <p className={`${big ? "mt-2 text-base" : "mt-1 text-sm"} opacity-90`}>{c.tagline}</p>
        {big && <p className="mt-4 max-w-xl text-sm leading-relaxed opacity-85">{c.story}</p>}
        {(count !== undefined || fromPrice) && (
          <p className="mt-3 text-xs font-medium uppercase tracking-wide opacity-80">
            {count !== undefined && `${count} pieces`}{fromPrice ? ` · from ${fromPrice}` : ""}
          </p>
        )}
      </div>
    </div>
  );
}
