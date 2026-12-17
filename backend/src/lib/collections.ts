// Themed collections: groups of products with a shared look. Membership lives here (no schema change);
// the frontend has the matching names, stories and banner art in src/lib/collections.ts.
export const COLLECTIONS: Record<string, { name: string; words: string[]; slugs: string[] }> = {
  traveller: {
    name: "Traveller",
    words: ["traveller", "traveler", "travel", "trunk", "explorer", "wanderlust"],
    slugs: ["yatra-trunk-coffee-table", "safar-campaign-desk", "neem-lounge-armchair", "chandni-bedside-table", "vidya-wall-shelf-set", "panghat-dining-bench", "kaveri-coffee-table", "nidra-queen-bed-with-storage", "almira-3-door-wardrobe"],
  },
  chess: {
    name: "Chess Club",
    words: ["chess", "games", "board game", "checkmate", "checkered"],
    slugs: ["shatranj-chess-coffee-table", "wazir-wingback-armchair", "ekta-round-dining-table", "granth-bookcase-with-doors", "neem-lounge-armchair", "sangam-4-seater-dining-set", "thali-dining-chair-set-of-2"],
  },
  "wizards-library": {
    name: "Wizard's Library",
    words: ["wizard", "magic", "magical", "library", "potion", "spell", "hogwarts", "harry potter", "fantasy"],
    slugs: ["jadugar-arched-bookcase", "taara-writing-desk", "granth-bookcase-with-doors", "saanjh-l-shaped-sofa", "panghat-dining-bench", "patra-filing-cabinet"],
  },
  artist: {
    name: "Artist's Studio",
    words: ["artist", "art", "studio", "paint", "painter", "creative", "sketch"],
    slugs: ["chitra-gallery-wall-shelf", "kala-paint-drawer-chest", "lekhan-study-desk", "dhyan-ergonomic-chair", "ridge-5-tier-bookshelf", "swapna-single-bed", "tala-tv-unit", "rasoi-crockery-unit", "kona-corner-desk"],
  },
  luxury: {
    name: "Luxury",
    words: ["luxury", "luxurious", "royal", "premium", "grand", "palace", "velvet"],
    slugs: ["maharani-velvet-sofa", "rajmahal-carved-king-bed", "shanti-king-bed", "roop-dresser-with-mirror", "utsav-6-seater-dining-table", "saanjh-l-shaped-sofa", "aranya-3-seater-sofa"],
  },
};

export const collectionKeys = Object.keys(COLLECTIONS);

/** Collections a product belongs to. */
export function collectionsOf(slug: string): string[] {
  return collectionKeys.filter((k) => COLLECTIONS[k].slugs.includes(slug));
}

/** A collection the message names, if any. */
export function collectionInText(text: string): string | null {
  const t = text.toLowerCase();
  return collectionKeys.find((k) => COLLECTIONS[k].words.some((w) => new RegExp(`\\b${w}`).test(t))) ?? null;
}
