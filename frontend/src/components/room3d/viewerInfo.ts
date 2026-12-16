import type { Product } from "@/lib/types";
import { modelKind } from "./materials";

type ViewerKind = "wardrobe" | "dresser" | "bedside" | "drawers" | "bookcaseDoors" | "sideboard" | "living";

const OPEN_LABEL: Record<Exclude<ViewerKind, "living">, [string, string]> = {
  wardrobe: ["Open the doors", "Close the doors"],
  dresser: ["Open the drawers", "Close the drawers"],
  bedside: ["Open the drawer", "Close the drawer"],
  drawers: ["Open the drawers", "Close the drawers"],
  bookcaseDoors: ["Open the doors", "Close the doors"],
  sideboard: ["Open doors and drawers", "Close them"],
};

export function viewerKind(p: Pick<Product, "category" | "name">): ViewerKind | null {
  switch (p.category.toLowerCase()) {
    case "wardrobe":
      return "wardrobe";
    case "dresser":
      return "dresser";
    case "bedside table":
      return "bedside";
    case "storage":
      return "drawers";
    case "sideboard":
      return "sideboard";
    case "bookshelf":
      return /door/i.test(p.name) ? "bookcaseDoors" : "living";
    default:
      return modelKind(p.category) ? "living" : null;
  }
}

/** Which products can be shown in 3D, and the open/close labels if they have doors or drawers. */
export function viewerInfo(p: Pick<Product, "category" | "name">): { has3d: boolean; openLabels: [string, string] | null } {
  const k = viewerKind(p);
  if (!k) return { has3d: false, openLabels: null };
  if (k === "living") return { has3d: true, openLabels: p.category.toLowerCase() === "tv unit" ? ["Open the doors", "Close the doors"] : null };
  return { has3d: true, openLabels: OPEN_LABEL[k] };
}

