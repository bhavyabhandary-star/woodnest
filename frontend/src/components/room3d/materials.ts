// Colours for the 3D models, taken from each product's finish so the room matches the catalogue.
const FINISH_COLOURS: Record<string, string> = {
  "honey matte": "#a8703c",
  "walnut stain": "#5b3a26",
  "dark walnut": "#3d281b",
  "light oak": "#cdaa78",
  "natural oil": "#9c6b40",
  "white wash": "#e6dfd2",
};

export function woodColour(finish: string): string {
  return FINISH_COLOURS[finish.trim().toLowerCase()] ?? "#8a5a36";
}

export const LINEN = "#d8cbb2";
export const LINEN_DARK = "#c4b497";
export const METAL = "#2a2623";

// Which products have a 3D model. Others show "3D model coming soon".
export type ModelKind = "sofa" | "armchair" | "coffeeTable" | "tvUnit" | "bookshelf";

/** Models with doors that can open in the 3D room. */
export const OPENABLE: ModelKind[] = ["tvUnit"];

export function modelKind(category: string): ModelKind | null {
  switch (category.toLowerCase()) {
    case "sofa":
      return "sofa";
    case "armchair":
      return "armchair";
    case "coffee table":
      return "coffeeTable";
    case "tv unit":
      return "tvUnit";
    case "bookshelf":
      return "bookshelf";
    default:
      return null;
  }
}
