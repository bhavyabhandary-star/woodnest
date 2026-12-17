// New pieces made for the themed collections (src/lib/collections.ts). Seeded with the rest by seed.ts;
// `npm run db:themed` adds only the ones the database doesn't have yet.
import type { Room } from "@prisma/client";

export type ThemedProduct = {
  name: string; room: Room; category: string; l: number; w: number; h: number;
  material: string; finish: string; price: number; stock: number; description: string;
};

export const themedProducts: ThemedProduct[] = [
  // Traveller
  { name: "Yatra Trunk Coffee Table", room: "LIVING", category: "Coffee Table", l: 100, w: 60, h: 45, material: "Mango wood", finish: "Dark walnut", price: 14999, stock: 10, description: "Styled like an old steamer trunk, with brass-finish corners and leather-look straps. A lower shelf holds maps, books and souvenirs from the last trip." },
  { name: "Safar Campaign Desk", room: "STUDY", category: "Study Desk", l: 110, w: 55, h: 76, material: "Teak wood", finish: "Walnut stain", price: 19999, stock: 8, description: "Inspired by fold-away travelling desks, with brass-finish corner guards and two drawers for passports, postcards and chargers." },
  // Chess
  { name: "Shatranj Chess Coffee Table", room: "LIVING", category: "Coffee Table", l: 90, w: 90, h: 42, material: "Sheesham wood", finish: "Dark walnut", price: 17999, stock: 8, description: "A square table with a playable 8 x 8 chessboard inlaid in light and dark wood on top. Each square is 6 cm, the size for a standard tournament set." },
  { name: "Wazir Wingback Armchair", room: "LIVING", category: "Armchair", l: 80, w: 82, h: 105, material: "Teak wood", finish: "Dark walnut", price: 21999, stock: 10, description: "A high wingback chair for long games: firm seat, tall back and wide arms to rest on while you think about the next move." },
  // Wizard's Library
  { name: "Jadugar Arched Bookcase", room: "STUDY", category: "Bookshelf", l: 100, w: 38, h: 210, material: "Sheesham wood", finish: "Dark walnut", price: 27999, stock: 6, description: "A tall bookcase with an arched crown like an old library, five deep shelves for heavy books, potion bottles and a lantern or two." },
  { name: "Taara Writing Desk", room: "STUDY", category: "Study Desk", l: 120, w: 60, h: 76, material: "Mango wood", finish: "Dark walnut", price: 16499, stock: 8, description: "A dark, candle-lit-library style writing desk with two drawers for quills, notebooks and the odd spell book." },
  // Artist
  { name: "Chitra Gallery Wall Shelf", room: "STUDY", category: "Wall Shelf", l: 90, w: 20, h: 60, material: "Pine wood", finish: "White wash", price: 4999, stock: 20, description: "Three slim ledges with a lip, made to lean canvases, sketchbooks and prints against the wall and swap them around." },
  { name: "Kala Paint Drawer Chest", room: "STUDY", category: "Storage", l: 60, w: 45, h: 90, material: "Mango wood", finish: "Natural oil", price: 12999, stock: 12, description: "Four wide, shallow drawers sized for paint tubes, brushes and A3 paper, so supplies stay flat and easy to find." },
  // Luxury
  { name: "Maharani Velvet Sofa", room: "LIVING", category: "Sofa", l: 220, w: 95, h: 88, material: "Teak wood", finish: "Dark walnut", price: 79999, stock: 4, description: "A grand three-seater with a hand-finished teak frame, deep velvet cushions and brass-finish feet. Made to be the centre of the room." },
  { name: "Rajmahal Carved King Bed", room: "BEDROOM", category: "Bed", l: 205, w: 190, h: 125, material: "Teak wood", finish: "Honey matte", price: 74999, stock: 4, description: "A king bed with a tall, hand-carved teak headboard in a palace-inspired pattern. Fits a 180 x 195 cm king mattress." },
];
