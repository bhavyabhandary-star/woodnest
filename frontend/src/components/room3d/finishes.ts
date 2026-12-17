// Finishes and fabrics shoppers can preview on the 3D model.
import { LINEN, LINEN_DARK, woodColour } from "./materials";

export const WOOD_FINISHES = [
  { name: "Light oak", label: "Light oak" },
  { name: "Natural oil", label: "Natural oil" },
  { name: "Honey matte", label: "Teak honey" },
  { name: "Walnut stain", label: "Walnut" },
  { name: "Dark walnut", label: "Dark walnut" },
  { name: "White wash", label: "White wash" },
].map((f) => ({ ...f, colour: woodColour(f.name), slug: f.name.toLowerCase().replace(/\s+/g, "-") }));

export type FabricChoice = { name: string; main: string; dark: string };

export const FABRICS: FabricChoice[] = [
  { name: "Natural linen", main: LINEN, dark: LINEN_DARK },
  { name: "Sage", main: "#a7b39a", dark: "#8f9c83" },
  { name: "Terracotta", main: "#c0775a", dark: "#a86449" },
  { name: "Mustard", main: "#d0a548", dark: "#b88e37" },
  { name: "Indigo", main: "#4d5d82", dark: "#3e4c6d" },
  { name: "Charcoal", main: "#55524f", dark: "#454240" },
];

const EMERALD_VELVET: FabricChoice = { name: "Emerald velvet", main: "#1d4231", dark: "#163526" };

/** Fabric options for a product, the one it is sold in first. */
export function fabricsFor(p: { name: string; description?: string }): FabricChoice[] {
  return /velvet/i.test(`${p.name} ${p.description ?? ""}`) ? [EMERALD_VELVET, ...FABRICS] : FABRICS;
}

const UPHOLSTERED = ["sofa", "armchair", "dining chair", "dining set"];
const NO_WOOD = ["study chair"];

export function swapOptions(category: string) {
  const c = category.toLowerCase();
  return { wood: !NO_WOOD.includes(c), fabric: UPHOLSTERED.includes(c) };
}

/** Blend two hex colours; t from 0 to 1. */
export function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}
