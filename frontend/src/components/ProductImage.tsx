/* eslint-disable @next/next/no-img-element */
import type { Product } from "@/lib/types";
import photos from "@/lib/photo-manifest.json";

const PHOTOS = photos as Record<string, string[]>;

/** Our own photos for a product, main view first. Empty when there are none. */
export function productPhotos(slug?: string): string[] {
  return (slug && PHOTOS[slug]) || [];
}

// Product picture: an admin-set imageUrl, else our own photo in public/products/<slug>.jpg,
// else a drawn illustration whose wood colour follows the product's finish.
function woodColour(finish: string) {
  const f = finish.toLowerCase();
  if (f.includes("dark")) return ["#4a2f22", "#6b4632"];
  if (f.includes("walnut")) return ["#6b4632", "#8a5d42"];
  if (f.includes("honey")) return ["#b07a45", "#c99560"];
  if (f.includes("white")) return ["#e9e1d4", "#f5efe6"];
  if (f.includes("light oak")) return ["#c8a27a", "#dcbf98"];
  return ["#a7774f", "#c19068"];
}

type Kind = "sofa" | "chair" | "table" | "bed" | "tall" | "desk" | "low" | "shelf";

function kindOf(category: string): Kind {
  const c = category.toLowerCase();
  if (c.includes("sofa")) return "sofa";
  if (c.includes("chair") || c.includes("armchair")) return "chair";
  if (c.includes("bed") && !c.includes("bedside")) return "bed";
  if (c.includes("wardrobe") || c.includes("bookshelf") || c.includes("dresser") || c.includes("sideboard")) return "tall";
  if (c.includes("desk")) return "desk";
  if (c.includes("wall shelf")) return "shelf";
  if (c.includes("bedside") || c.includes("tv") || c.includes("storage") || c.includes("bench")) return "low";
  return "table";
}

function Drawing({ kind, dark, light }: { kind: Kind; dark: string; light: string }) {
  const fabric = "#d9cbb5";
  switch (kind) {
    case "sofa":
      return (
        <g>
          <rect x="40" y="70" width="160" height="50" rx="10" fill={fabric} />
          <rect x="30" y="95" width="180" height="40" rx="10" fill="#cdbca2" />
          <rect x="22" y="85" width="26" height="55" rx="8" fill={fabric} />
          <rect x="192" y="85" width="26" height="55" rx="8" fill={fabric} />
          <rect x="40" y="140" width="8" height="18" fill={dark} />
          <rect x="192" y="140" width="8" height="18" fill={dark} />
        </g>
      );
    case "chair":
      return (
        <g>
          <rect x="85" y="50" width="70" height="60" rx="8" fill={light} />
          <rect x="78" y="105" width="84" height="18" rx="5" fill={fabric} />
          <rect x="84" y="123" width="7" height="40" fill={dark} />
          <rect x="149" y="123" width="7" height="40" fill={dark} />
        </g>
      );
    case "bed":
      return (
        <g>
          <rect x="30" y="55" width="22" height="100" rx="4" fill={dark} />
          <rect x="52" y="100" width="160" height="40" rx="4" fill={light} />
          <rect x="52" y="88" width="160" height="16" rx="6" fill="#f3ede4" />
          <rect x="58" y="76" width="44" height="16" rx="7" fill="#ffffff" />
          <rect x="110" y="80" width="102" height="24" rx="6" fill={fabric} />
          <rect x="205" y="140" width="7" height="16" fill={dark} />
        </g>
      );
    case "tall":
      return (
        <g>
          <rect x="70" y="30" width="100" height="130" rx="4" fill={light} />
          <line x1="120" y1="34" x2="120" y2="156" stroke={dark} strokeWidth="2" />
          <circle cx="114" cy="95" r="3" fill={dark} />
          <circle cx="126" cy="95" r="3" fill={dark} />
          <rect x="70" y="156" width="100" height="6" fill={dark} />
        </g>
      );
    case "desk":
      return (
        <g>
          <rect x="35" y="85" width="170" height="12" rx="3" fill={light} />
          <rect x="150" y="97" width="50" height="60" fill={dark} />
          <rect x="155" y="105" width="40" height="18" rx="2" fill={light} />
          <rect x="40" y="97" width="8" height="60" fill={dark} />
          <rect x="70" y="55" width="50" height="30" rx="3" fill="#2b2b2b" />
        </g>
      );
    case "shelf":
      return (
        <g>
          {[60, 100, 140].map((y) => (
            <g key={y}>
              <rect x="55" y={y} width="130" height="8" rx="2" fill={light} />
              <rect x="70" y={y - 22} width="10" height="22" fill="#7a8b6f" />
              <rect x="82" y={y - 18} width="8" height="18" fill="#c8a27a" />
            </g>
          ))}
        </g>
      );
    case "low":
      return (
        <g>
          <rect x="45" y="85" width="150" height="60" rx="4" fill={light} />
          <line x1="120" y1="89" x2="120" y2="141" stroke={dark} strokeWidth="2" />
          <rect x="100" y="110" width="12" height="3" fill={dark} />
          <rect x="128" y="110" width="12" height="3" fill={dark} />
          <rect x="52" y="145" width="7" height="12" fill={dark} />
          <rect x="181" y="145" width="7" height="12" fill={dark} />
        </g>
      );
    default:
      return (
        <g>
          <rect x="30" y="80" width="180" height="14" rx="4" fill={light} />
          <rect x="45" y="94" width="9" height="62" fill={dark} />
          <rect x="186" y="94" width="9" height="62" fill={dark} />
        </g>
      );
  }
}

export function ProductImage({ product, className = "" }: { product: Pick<Product, "name" | "category" | "finish" | "imageUrl"> & { slug?: string }; className?: string }) {
  const src = product.imageUrl || productPhotos(product.slug)[0] || null;
  if (src) {
    return <img src={src} alt={product.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  const [dark, light] = woodColour(product.finish);
  return (
    <svg viewBox="0 0 240 180" role="img" aria-label={product.name} className={`h-full w-full ${className}`}>
      <rect width="240" height="180" fill="#f3ede4" />
      <ellipse cx="120" cy="162" rx="95" ry="7" fill="#e7dfd4" />
      <Drawing kind={kindOf(product.category)} dark={dark} light={light} />
    </svg>
  );
}
