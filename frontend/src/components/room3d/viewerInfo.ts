import type { Product } from "@/lib/types";
import { modelKind } from "./materials";

type ViewerKind =
  | "wardrobe" | "dresser" | "bedside" | "drawers" | "bookcaseDoors" | "sideboard" | "living"
  | "storageBed" | "bed" | "slattedBed" | "table" | "roundTable" | "diningSet" | "chairPair" | "bench" | "desk" | "cornerDesk" | "officeChair" | "wallShelf"
  | "trunkTable" | "campaignDesk" | "archedBookcase" | "carvedBed" | "wingback" | "caneChair";

const OPEN_LABEL: Partial<Record<ViewerKind, [string, string]>> = {
  wardrobe: ["Open the doors", "Close the doors"],
  dresser: ["Open the drawers", "Close the drawers"],
  bedside: ["Open the drawer", "Close the drawer"],
  drawers: ["Open the drawers", "Close the drawers"],
  bookcaseDoors: ["Open the doors", "Close the doors"],
  sideboard: ["Open doors and drawers", "Close them"],
  storageBed: ["Lift the storage", "Close the storage"],
  desk: ["Open the drawers", "Close the drawers"],
  campaignDesk: ["Open the drawers", "Close the drawers"],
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
    case "bed":
      if (/carved/i.test(p.name)) return "carvedBed";
      return /storage/i.test(p.name) ? "storageBed" : /king/i.test(p.name) ? "slattedBed" : "bed";
    case "dining table":
      return /round/i.test(p.name) ? "roundTable" : "table";
    case "dining set":
      return "diningSet";
    case "dining chair":
      return "chairPair";
    case "bench":
      return "bench";
    case "study desk":
      if (/campaign/i.test(p.name)) return "campaignDesk";
      return /corner/i.test(p.name) ? "cornerDesk" : "desk";
    case "study chair":
      return "officeChair";
    case "wall shelf":
      return "wallShelf";
    case "bookshelf":
      if (/arched/i.test(p.name)) return "archedBookcase";
      return /door/i.test(p.name) ? "bookcaseDoors" : "living";
    case "coffee table":
      return /trunk/i.test(p.name) ? "trunkTable" : "living";
    case "armchair":
      return /wingback/i.test(p.name) ? "wingback" : /lounge/i.test(p.name) ? "caneChair" : "living";
    default:
      return modelKind(p.category) ? "living" : null;
  }
}

/** Which products can be shown in 3D, and the open/close labels if they have doors or drawers. */
export function viewerInfo(p: Pick<Product, "category" | "name">): { has3d: boolean; openLabels: [string, string] | null } {
  const k = viewerKind(p);
  if (!k) return { has3d: false, openLabels: null };
  if (k === "living") return { has3d: true, openLabels: p.category.toLowerCase() === "tv unit" ? ["Open the doors", "Close the doors"] : null };
  return { has3d: true, openLabels: OPEN_LABEL[k] ?? null };
}

