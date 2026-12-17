// The shop assistant's knowledge base: short, self-contained notes it retrieves from to answer questions.
// Store policies here must match the rules the code enforces (lib/rules.ts): delivery 5-10 days,
// assembly ₹499 per item, 30-day returns after delivery, simulated payment.

export type KbChunk = { id: string; title: string; tags: string[]; text: string };

export const KB: KbChunk[] = [
  {
    id: "care-sheesham",
    title: "Caring for sheesham wood",
    tags: ["sheesham", "rosewood", "solid wood", "care", "clean", "polish", "oil", "scratch"],
    text: "Dust sheesham with a soft dry cloth every few days. Wipe spills at once with a slightly damp cloth, then dry it. Every 3 to 4 months rub in a little teak or linseed oil along the grain to keep the honey finish rich. Keep it out of strong direct sun and away from AC vents, which can dry and crack the wood. Use coasters and mats for hot or wet things.",
  },
  {
    id: "care-teak",
    title: "Caring for teak wood",
    tags: ["teak", "solid wood", "care", "clean", "oil"],
    text: "Teak has natural oils, so it needs little care. Dust it weekly and wipe with a damp cloth, then dry. Oil it once or twice a year with teak oil if the surface looks dry. Avoid harsh cleaners and silicone sprays; they leave a film. Small scratches can be buffed out with fine sandpaper (400 grit) along the grain, then a drop of oil.",
  },
  {
    id: "care-mango",
    title: "Caring for mango wood",
    tags: ["mango", "solid wood", "care", "clean", "natural oil"],
    text: "Mango wood is lighter and a little softer. Dust it with a dry cloth and wipe spills quickly; it can mark if water sits on it. Re-oil the natural oil finish every 6 months with furniture oil or wax. Keep it away from heaters and direct sun, and lift rather than drag it, so the joints stay tight.",
  },
  {
    id: "care-pine",
    title: "Caring for pine wood",
    tags: ["pine", "white wash", "shelf", "care", "clean"],
    text: "Pine is a soft wood that dents more easily. Dust it with a dry cloth and wipe with a barely damp cloth if needed. The white wash finish shows dirt, so clean marks early with mild soapy water on a wrung-out cloth. For wall shelves, keep heavy items near the brackets and check the wall plugs are tight every few months.",
  },
  {
    id: "care-engineered",
    title: "Caring for engineered wood with oak veneer",
    tags: ["engineered", "veneer", "oak", "light oak", "wardrobe", "tv unit", "care", "clean", "moisture", "swell"],
    text: "Engineered wood with oak veneer is stable but does not like water. Wipe with a dry or barely damp cloth and dry it at once; standing water at the edges can make the board swell. Do not use oil or polish on veneer. Tighten hinges and handles with a screwdriver once a year. Keep it a few centimetres off damp walls in the monsoon.",
  },
  {
    id: "care-fabric",
    title: "Caring for linen and fabric upholstery",
    tags: ["fabric", "linen", "velvet", "sofa", "cushion", "armchair", "upholstery", "stain", "clean", "vacuum"],
    text: "Vacuum cushions weekly with a soft brush (brush velvet along its pile). Blot spills straight away with a clean white cloth; do not rub. For marks, use a little mild soap in water, test on a hidden spot first, and let it air-dry. Turn and plump seat cushions every week so they wear evenly. Keep fabric out of strong sun to stop fading.",
  },
  {
    id: "care-mesh-chair",
    title: "Caring for the ergonomic mesh chair",
    tags: ["mesh", "chair", "ergonomic", "study chair", "castor", "gas lift"],
    text: "Vacuum the mesh back with a brush attachment and wipe the frame with a damp cloth. Tighten the screws under the seat every few months. Clean hair from the castors so they roll freely. Do not stand on the chair; the gas lift is made for sitting only.",
  },
  {
    id: "care-general",
    title: "Everyday furniture care",
    tags: ["care", "clean", "maintain", "polish", "termite", "monsoon", "humidity", "sun"],
    text: "Dust often with a soft cloth, wipe spills quickly, and use coasters. Keep wood out of direct sun and away from AC vents and heaters. In the monsoon, leave a small gap between furniture and walls and keep the room aired. Lift furniture instead of dragging it. Felt pads under legs protect both the floor and the joints.",
  },
  {
    id: "delivery",
    title: "Delivery times and areas",
    tags: ["delivery", "deliver", "shipping", "ship", "when", "days", "arrive", "pincode", "city", "truck", "track"],
    text: "We deliver in 5 to 10 days from the order date, free of charge, to the pincodes on our list in Bengaluru, Mumbai, Navi Mumbai, Pune, New Delhi, Noida, Gurugram, Hyderabad, Chennai, Kolkata, Ahmedabad, Jaipur and Kochi. Check your pincode on any product page or at checkout. After you order, the order page shows a delivery tracker with the expected dates.",
  },
  {
    id: "assembly",
    title: "Assembly service",
    tags: ["assembly", "assemble", "install", "fit", "setup", "carpenter", "499"],
    text: "Add assembly for ₹499 per item when you add a product to your cart. Our team assembles it at your home on delivery day and takes the packaging away. Without assembly, each piece comes with simple instructions and the tools you need.",
  },
  {
    id: "returns",
    title: "Returns and refunds",
    tags: ["return", "refund", "exchange", "damaged", "broken", "cancel", "money back"],
    text: "You can request a return within 30 days of delivery from your order page. Once we approve it, we collect the item and refund you. You can cancel an order before it ships. If something arrives damaged, request a return and mention it in the reason.",
  },
  {
    id: "payment",
    title: "Payment",
    tags: ["pay", "payment", "card", "upi", "cod", "cash", "price", "emi"],
    text: "WoodNest is a student project, so payment is simulated: no real money is taken. At checkout you choose to pay or to fail the payment, to see both paths. Delivery is free.",
  },
  {
    id: "sizing",
    title: "Checking that furniture fits",
    tags: ["size", "fit", "measure", "dimension", "room", "space", "door", "lift", "3d"],
    text: "Every product lists its length, width and height in centimetres. Measure your room, doorways and lift before ordering; the piece must pass through the narrowest one. On a product page, tap the photo to see it in 3D at its real size with measurement lines, or use Design Your Room to place pieces in a room of your size.",
  },
];

/** Care note for a product's material. */
export function careFor(material: string, category: string): KbChunk[] {
  const m = material.toLowerCase();
  const out: KbChunk[] = [];
  const pick = (id: string) => {
    const c = KB.find((k) => k.id === id);
    if (c) out.push(c);
  };
  if (m.includes("sheesham")) pick("care-sheesham");
  else if (m.includes("teak")) pick("care-teak");
  else if (m.includes("mango")) pick("care-mango");
  else if (m.includes("pine")) pick("care-pine");
  else if (m.includes("engineered") || m.includes("veneer")) pick("care-engineered");
  else if (m.includes("mesh")) pick("care-mesh-chair");
  else pick("care-general");
  if (["sofa", "armchair", "dining chair", "dining set"].includes(category.toLowerCase())) pick("care-fabric");
  return out;
}

/** What to suggest alongside a category, best first. */
export const PAIRS: Record<string, string[]> = {
  sofa: ["Coffee Table", "TV Unit", "Armchair", "Bookshelf"],
  armchair: ["Coffee Table", "Sofa", "Bookshelf"],
  "coffee table": ["Sofa", "Armchair", "TV Unit"],
  "tv unit": ["Sofa", "Coffee Table", "Bookshelf"],
  bookshelf: ["Armchair", "Study Desk", "Study Chair"],
  bed: ["Bedside Table", "Wardrobe", "Dresser"],
  wardrobe: ["Bed", "Dresser", "Bedside Table"],
  "bedside table": ["Bed", "Dresser"],
  dresser: ["Bed", "Wardrobe", "Bedside Table"],
  "dining table": ["Dining Chair", "Bench", "Sideboard"],
  "dining set": ["Sideboard", "Bench"],
  "dining chair": ["Dining Table", "Bench", "Sideboard"],
  bench: ["Dining Table", "Dining Chair"],
  sideboard: ["Dining Table", "Dining Chair"],
  "study desk": ["Study Chair", "Storage", "Wall Shelf", "Bookshelf"],
  "study chair": ["Study Desk", "Wall Shelf"],
  storage: ["Study Desk", "Study Chair"],
  "wall shelf": ["Study Desk", "Study Chair", "Bookshelf"],
};
