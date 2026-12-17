// Themed collections shown to shoppers. Which products belong to each is decided by the backend
// (backend/src/lib/collections.ts); keys must match.
export type Collection = {
  key: string;
  name: string;
  tagline: string;
  story: string;
  icon: string;
  bg: string; // banner gradient
  ink: string; // banner text colour
};

export const COLLECTIONS: Collection[] = [
  {
    key: "traveller",
    name: "Traveller",
    tagline: "Trunks, campaign desks and souvenirs on show",
    story: "For people who are always planning the next trip. Steamer-trunk tables, brass corners, and shelves for the things you brought back.",
    icon: "🧭",
    bg: "linear-gradient(135deg,#3f5a4a 0%,#7a8f6a 55%,#c9b48a 100%)",
    ink: "#fdf8ee",
  },
  {
    key: "chess",
    name: "Chess Club",
    tagline: "A real board on the table and a chair to think in",
    story: "Game night, every night. A coffee table with a playable inlaid chessboard, a high wingback for long games, and a round table for the rematch.",
    icon: "♞",
    bg: "linear-gradient(135deg,#1f1a17 0%,#4a3a2e 60%,#8c7158 100%)",
    ink: "#f5ede0",
  },
  {
    key: "wizards-library",
    name: "Wizard's Library",
    tagline: "Dark wood, arched shelves and lantern light",
    story: "An old-library look for book lovers and fantasy fans: arched bookcases, deep walnut, a writing desk by candlelight. Our own take on the magical library, not tied to any book or film.",
    icon: "✨",
    bg: "linear-gradient(135deg,#1b1f3a 0%,#3b2f5c 55%,#7a5c3a 100%)",
    ink: "#f4e9c8",
  },
  {
    key: "artist",
    name: "Artist's Studio",
    tagline: "Light wood, flat drawers and walls for your work",
    story: "Bright, washable and practical. Shallow drawers for paints and paper, ledges to lean canvases on, and a desk that can take a mess.",
    icon: "🎨",
    bg: "linear-gradient(135deg,#f3e6d4 0%,#e9b87a 45%,#d0705a 100%)",
    ink: "#2b1d14",
  },
  {
    key: "luxury",
    name: "Luxury",
    tagline: "Carved teak, velvet and brass",
    story: "Our grandest pieces. Hand-carved teak, velvet cushions and brass-finish details, for a room that feels like a palace suite.",
    icon: "👑",
    bg: "linear-gradient(135deg,#2a1a12 0%,#5c3a1e 50%,#b8893a 100%)",
    ink: "#fbf1dc",
  },
];

export const collectionByKey = (key: string) => COLLECTIONS.find((c) => c.key === key);
