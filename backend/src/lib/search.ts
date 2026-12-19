import type { Prisma } from "@prisma/client";

// Product search: every word the shopper types must match somewhere in the product
// (name, category, material, finish, description or room). Words can match different fields,
// so "study table" finds tables and desks in the Study room, and "teak bed" finds teak beds.
// The database query (searchWhere) finds candidates; matchesSearch then keeps only products where
// each word starts a word in the text, so "table" does not match "adjustable" or "comfortable".

const ROOM_WORDS: Record<string, "LIVING" | "BEDROOM" | "DINING" | "STUDY"> = {
  living: "LIVING",
  bedroom: "BEDROOM",
  dining: "DINING",
  study: "STUDY",
};

// A few everyday words shoppers use for the same piece. "table" also finds desks
// (a study table is a desk), "couch" finds sofas, "cupboard" and "almirah" find wardrobes.
const SYNONYMS: Record<string, string[]> = {
  table: ["table", "desk"],
  couch: ["couch", "sofa"],
  cupboard: ["cupboard", "wardrobe"],
  almirah: ["almirah", "wardrobe", "almira"],
  bookcase: ["bookcase", "bookshelf"],
  bookshelf: ["bookshelf", "bookcase"],
};

// Small words that carry no meaning in a furniture search ("table for study").
const STOP_WORDS = new Set(["a", "an", "the", "for", "in", "of", "and", "to", "with", "room"]);

// "tables" -> "table", "chairs" -> "chair". Leaves short words and "-ss" words alone.
function singular(word: string): string {
  return word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;
}

export function searchWords(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((w) => w && !STOP_WORDS.has(w))
    .map(singular)
    .slice(0, 8);
}

export function searchWhere(q: string): Prisma.ProductWhereInput[] {
  return searchWords(q).map((word) => {
    const terms = SYNONYMS[word] ?? [word];
    const or: Prisma.ProductWhereInput[] = terms.flatMap((t) => [
      { name: { contains: t, mode: "insensitive" } },
      { category: { contains: t, mode: "insensitive" } },
      { material: { contains: t, mode: "insensitive" } },
      { finish: { contains: t, mode: "insensitive" } },
      { description: { contains: t, mode: "insensitive" } },
    ]);
    const room = ROOM_WORDS[word];
    if (room) or.push({ room });
    return { OR: or };
  });
}

type Searchable = { name: string; category: string; material: string; finish: string; description: string; room: string };

export function matchesSearch(p: Searchable, q: string): boolean {
  const text = [p.name, p.category, p.material, p.finish, p.description].join(" ").toLowerCase();
  return searchWords(q).every((word) => {
    if (ROOM_WORDS[word] === p.room) return true;
    const terms = SYNONYMS[word] ?? [word];
    return terms.some((t) => new RegExp(`(^|[^a-z0-9])${t.replace(/[^a-z0-9]/g, "\\$&")}`).test(text));
  });
}
