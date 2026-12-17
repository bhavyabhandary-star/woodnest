// Seed data for WoodNest. Safe to re-run: every row is upserted by a unique key.
import { PrismaClient, type Room } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { themedProducts } from "./themed-products.js";

try {
  process.loadEnvFile();
} catch {}

const prisma = new PrismaClient();

type P = {
  name: string; room: Room; category: string; l: number; w: number; h: number;
  material: string; finish: string; price: number; stock: number; description: string;
};

const products: P[] = [
  // Living room
  { name: "Aranya 3-Seater Sofa", room: "LIVING", category: "Sofa", l: 210, w: 90, h: 85, material: "Sheesham wood", finish: "Honey matte", price: 42999, stock: 12, description: "A solid sheesham frame with deep, high-density foam cushions in a soft cotton-linen weave. Seats three comfortably and the cushions are removable for cleaning." },
  { name: "Neem Lounge Armchair", room: "LIVING", category: "Armchair", l: 78, w: 80, h: 88, material: "Mango wood", finish: "Natural oil", price: 15499, stock: 20, description: "A low, relaxed armchair with angled arms and a woven-back look. Great as a reading corner chair." },
  { name: "Kaveri Coffee Table", room: "LIVING", category: "Coffee Table", l: 110, w: 60, h: 42, material: "Teak wood", finish: "Walnut stain", price: 12999, stock: 18, description: "Rounded-corner coffee table with a lower shelf for books and remotes. Teak top resists everyday spills." },
  { name: "Tala TV Unit", room: "LIVING", category: "TV Unit", l: 180, w: 40, h: 50, material: "Engineered wood with oak veneer", finish: "Light oak", price: 18999, stock: 15, description: "Fits TVs up to 75 inches. Two drawers, two open bays and cable cut-outs at the back." },
  { name: "Ridge 5-Tier Bookshelf", room: "LIVING", category: "Bookshelf", l: 90, w: 32, h: 180, material: "Pine wood", finish: "White wash", price: 9999, stock: 25, description: "Tall open bookshelf with five fixed shelves. Wall anchor included for safety." },
  { name: "Saanjh L-Shaped Sofa", room: "LIVING", category: "Sofa", l: 260, w: 160, h: 86, material: "Sheesham wood", finish: "Dark walnut", price: 64999, stock: 6, description: "A large L-shaped sectional with a reversible chaise. Fits family movie nights." },

  // Bedroom
  { name: "Nidra Queen Bed with Storage", room: "BEDROOM", category: "Bed", l: 210, w: 165, h: 95, material: "Sheesham wood", finish: "Honey matte", price: 38999, stock: 10, description: "Queen-size bed with hydraulic lift-up storage under the whole mattress area. Fits a 152 x 198 cm mattress." },
  { name: "Shanti King Bed", room: "BEDROOM", category: "Bed", l: 215, w: 190, h: 100, material: "Teak wood", finish: "Walnut stain", price: 52999, stock: 7, description: "King-size bed with a slatted headboard and solid teak legs. Fits a 182 x 198 cm mattress." },
  { name: "Almira 3-Door Wardrobe", room: "BEDROOM", category: "Wardrobe", l: 135, w: 58, h: 200, material: "Engineered wood with oak veneer", finish: "Light oak", price: 29999, stock: 9, description: "Three doors, a hanging rail, four shelves, two drawers and a full-length mirror inside." },
  { name: "Chandni Bedside Table", room: "BEDROOM", category: "Bedside Table", l: 45, w: 40, h: 55, material: "Mango wood", finish: "Natural oil", price: 6499, stock: 30, description: "One soft-close drawer and an open shelf. Sold individually." },
  { name: "Roop Dresser with Mirror", room: "BEDROOM", category: "Dresser", l: 100, w: 45, h: 150, material: "Sheesham wood", finish: "Honey matte", price: 21999, stock: 8, description: "Four-drawer dresser with a tilting mirror. Drawers run on metal channels." },
  { name: "Swapna Single Bed", room: "BEDROOM", category: "Bed", l: 198, w: 98, h: 80, material: "Pine wood", finish: "White wash", price: 14999, stock: 14, description: "Simple single bed for kids' rooms or guest rooms. Fits a 91 x 190 cm mattress." },

  // Dining
  { name: "Utsav 6-Seater Dining Table", room: "DINING", category: "Dining Table", l: 180, w: 90, h: 76, material: "Sheesham wood", finish: "Honey matte", price: 34999, stock: 8, description: "Six-seater solid wood dining table with tapered legs. Chairs sold separately." },
  { name: "Sangam 4-Seater Dining Set", room: "DINING", category: "Dining Set", l: 120, w: 75, h: 76, material: "Mango wood", finish: "Natural oil", price: 27999, stock: 10, description: "Table and four cushioned chairs in one set. Fits compact dining spaces." },
  { name: "Thali Dining Chair (Set of 2)", room: "DINING", category: "Dining Chair", l: 45, w: 50, h: 90, material: "Teak wood", finish: "Walnut stain", price: 11999, stock: 20, description: "Curved-back chairs with a padded seat. Price is for a pair." },
  { name: "Panghat Dining Bench", room: "DINING", category: "Bench", l: 140, w: 35, h: 45, material: "Sheesham wood", finish: "Dark walnut", price: 9499, stock: 12, description: "Backless bench that seats three. Pairs with the Utsav table." },
  { name: "Rasoi Crockery Unit", room: "DINING", category: "Sideboard", l: 120, w: 42, h: 160, material: "Engineered wood with oak veneer", finish: "Light oak", price: 24999, stock: 6, description: "Glass-door top for display, closed cabinet and two drawers below for cutlery and linen." },
  { name: "Ekta Round Dining Table", room: "DINING", category: "Dining Table", l: 110, w: 110, h: 76, material: "Teak wood", finish: "Natural oil", price: 29999, stock: 5, description: "Round four-seater on a pedestal base, so nobody bumps a table leg." },

  // Study
  { name: "Lekhan Study Desk", room: "STUDY", category: "Study Desk", l: 120, w: 60, h: 75, material: "Sheesham wood", finish: "Honey matte", price: 14999, stock: 16, description: "Writing desk with two drawers and a cable slot. Fits a laptop and a 27-inch monitor." },
  { name: "Dhyan Ergonomic Chair", room: "STUDY", category: "Study Chair", l: 62, w: 62, h: 115, material: "Bentwood and mesh", finish: "Natural with black mesh", price: 12499, stock: 22, description: "Height-adjustable chair with lumbar support and a breathable mesh back." },
  { name: "Granth Bookcase with Doors", room: "STUDY", category: "Bookshelf", l: 80, w: 35, h: 190, material: "Mango wood", finish: "Walnut stain", price: 16999, stock: 9, description: "Bookcase with open shelves on top and a closed cabinet below for files." },
  { name: "Kona Corner Desk", room: "STUDY", category: "Study Desk", l: 140, w: 110, h: 75, material: "Engineered wood with oak veneer", finish: "Light oak", price: 17999, stock: 7, description: "L-shaped desk that makes use of a room corner. Space for two screens." },
  { name: "Patra Filing Cabinet", room: "STUDY", category: "Storage", l: 45, w: 50, h: 70, material: "Teak wood", finish: "Natural oil", price: 8999, stock: 18, description: "Three lockable drawers on castors. Fits A4 hanging files." },
  { name: "Vidya Wall Shelf Set", room: "STUDY", category: "Wall Shelf", l: 90, w: 22, h: 30, material: "Pine wood", finish: "White wash", price: 3499, stock: 40, description: "Set of three floating shelves with hidden brackets. Wall plugs included." },
];

const pincodes = [
  { code: "560001", city: "Bengaluru", state: "Karnataka" },
  { code: "560034", city: "Bengaluru", state: "Karnataka" },
  { code: "560066", city: "Bengaluru", state: "Karnataka" },
  { code: "560102", city: "Bengaluru", state: "Karnataka" },
  { code: "400001", city: "Mumbai", state: "Maharashtra" },
  { code: "400050", city: "Mumbai", state: "Maharashtra" },
  { code: "400076", city: "Mumbai", state: "Maharashtra" },
  { code: "411001", city: "Pune", state: "Maharashtra" },
  { code: "411045", city: "Pune", state: "Maharashtra" },
  { code: "110001", city: "New Delhi", state: "Delhi" },
  { code: "110017", city: "New Delhi", state: "Delhi" },
  { code: "122002", city: "Gurugram", state: "Haryana" },
  { code: "500032", city: "Hyderabad", state: "Telangana" },
  { code: "500081", city: "Hyderabad", state: "Telangana" },
  { code: "600017", city: "Chennai", state: "Tamil Nadu" },
  { code: "600042", city: "Chennai", state: "Tamil Nadu" },
  { code: "700091", city: "Kolkata", state: "West Bengal" },
  { code: "380015", city: "Ahmedabad", state: "Gujarat" },
  // added 17 Dec: more of the big cities, so most shoppers in them can order
  { code: "560008", city: "Bengaluru", state: "Karnataka" },
  { code: "560011", city: "Bengaluru", state: "Karnataka" },
  { code: "560037", city: "Bengaluru", state: "Karnataka" },
  { code: "560038", city: "Bengaluru", state: "Karnataka" },
  { code: "560043", city: "Bengaluru", state: "Karnataka" },
  { code: "560068", city: "Bengaluru", state: "Karnataka" },
  { code: "560076", city: "Bengaluru", state: "Karnataka" },
  { code: "560078", city: "Bengaluru", state: "Karnataka" },
  { code: "560085", city: "Bengaluru", state: "Karnataka" },
  { code: "560095", city: "Bengaluru", state: "Karnataka" },
  { code: "560100", city: "Bengaluru", state: "Karnataka" },
  { code: "560103", city: "Bengaluru", state: "Karnataka" },
  { code: "560110", city: "Bengaluru", state: "Karnataka" },
  { code: "400053", city: "Mumbai", state: "Maharashtra" },
  { code: "400070", city: "Mumbai", state: "Maharashtra" },
  { code: "400703", city: "Navi Mumbai", state: "Maharashtra" },
  { code: "411014", city: "Pune", state: "Maharashtra" },
  { code: "411057", city: "Pune", state: "Maharashtra" },
  { code: "110024", city: "New Delhi", state: "Delhi" },
  { code: "110075", city: "New Delhi", state: "Delhi" },
  { code: "201301", city: "Noida", state: "Uttar Pradesh" },
  { code: "122018", city: "Gurugram", state: "Haryana" },
  { code: "500033", city: "Hyderabad", state: "Telangana" },
  { code: "500084", city: "Hyderabad", state: "Telangana" },
  { code: "600040", city: "Chennai", state: "Tamil Nadu" },
  { code: "600097", city: "Chennai", state: "Tamil Nadu" },
  { code: "700064", city: "Kolkata", state: "West Bengal" },
  { code: "380054", city: "Ahmedabad", state: "Gujarat" },
  { code: "302017", city: "Jaipur", state: "Rajasthan" },
  { code: "682024", city: "Kochi", state: "Kerala" },
];

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function upsertUser(name: string, email: string | undefined, password: string | undefined, role: "USER" | "ADMIN") {
  if (!email || !password) {
    console.warn(`Skipping ${role} login: set SEED_${role === "ADMIN" ? "ADMIN" : "SHOPPER"}_EMAIL and _PASSWORD in .env`);
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash, role, name },
    create: { email: email.toLowerCase(), passwordHash, role, name },
  });
  console.log(`${role} login ready: ${email}`);
}

// Sample reviews so the ratings and the AI "Customers say" summary can be shown in the demo.
// They come from three seeded demo buyer accounts with delivered orders (not real customers).
const demoBuyers = [
  { key: "1", name: "Ananya" },
  { key: "2", name: "Rohit" },
  { key: "3", name: "Meera" },
];
const sampleReviews: Record<string, [number, string][]> = {
  "aranya-3-seater-sofa": [
    [5, "Really solid frame and the honey finish looks warmer than in the photos. Cushions are firm but comfortable."],
    [4, "Comfortable and well built. Assembly took our two-person team about 40 minutes, worth paying for it."],
    [4, "Good sofa for the price. The fabric picks up a little lint, otherwise very happy after two months."],
  ],
  "nidra-queen-bed-with-storage": [
    [5, "The hydraulic storage is a lifesaver in a small flat. Lifts easily even with the mattress on."],
    [3, "Sturdy bed, but assembly was tricky and one panel had a small scratch. Support replaced it quickly."],
    [4, "Exactly the size listed and fits our 152 x 198 mattress perfectly. Lots of storage space underneath."],
  ],
  "lekhan-study-desk": [
    [5, "Perfect for working from home. Fits my laptop and a 27 inch monitor with room to spare."],
    [4, "Solid sheesham, drawers slide smoothly. Wish it had a keyboard tray, but the cable slot is handy."],
    [5, "Easy to assemble myself in 20 minutes. Feels much sturdier than the engineered wood desk I had before."],
  ],
  "utsav-6-seater-dining-table": [
    [5, "Beautiful table, seats six without elbows bumping."],
    [4, "Lovely grain. Heavy, so make sure you have help when it arrives."],
  ],
};

async function seedSampleReviews() {
  for (const b of demoBuyers) {
    const email = `demo-buyer-${b.key}@woodnest.test`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      // random password nobody knows: these accounts exist only to own the sample reviews
      create: { email, name: b.name, passwordHash: await bcrypt.hash(randomBytes(16).toString("hex"), 10) },
    });
    for (const [slug, reviews] of Object.entries(sampleReviews)) {
      const idx = demoBuyers.indexOf(b);
      const review = reviews[idx];
      if (!review) continue;
      const product = await prisma.product.findUnique({ where: { slug } });
      if (!product) continue;
      const orderNumber = `WN-SAMPLE-${b.key}-${product.id.slice(-6).toUpperCase()}`;
      const exists = await prisma.order.findUnique({ where: { orderNumber } });
      if (!exists) {
        const placed = new Date(Date.now() - 40 * 86_400_000);
        const delivered = new Date(Date.now() - 33 * 86_400_000);
        const from = new Date(placed.getTime() + 5 * 86_400_000);
        const to = new Date(placed.getTime() + 10 * 86_400_000);
        await prisma.order.create({
          data: {
            orderNumber, userId: user.id, status: "DELIVERED", paymentStatus: "PAID", paymentProvider: "SIMULATED",
            paymentRef: "SIM-SAMPLE", fullName: b.name, phone: "9000000000", addressLine: "Sample address",
            city: "Bengaluru", pincode: "560001", subtotal: product.price, assemblyFee: 0, total: product.price,
            expectedDeliveryFrom: from, expectedDeliveryTo: to, paidAt: placed, deliveredAt: delivered, createdAt: placed,
            items: { create: { productId: product.id, productName: product.name, unitPrice: product.price, quantity: 1, assembly: false, assemblyFee: 0, lineTotal: product.price } },
          },
        });
      }
      await prisma.review.upsert({
        where: { userId_productId: { userId: user.id, productId: product.id } },
        update: { rating: review[0], text: review[1] },
        create: { userId: user.id, productId: product.id, rating: review[0], text: review[1] },
      });
    }
  }
  console.log(`Sample reviews: ${await prisma.review.count()}`);
}

async function main() {
  for (const p of [...products, ...themedProducts]) {
    const slug = slugify(p.name);
    const data = {
      name: p.name, description: p.description, room: p.room, category: p.category,
      lengthCm: p.l, widthCm: p.w, heightCm: p.h, material: p.material, finish: p.finish,
      price: p.price, stock: p.stock, isActive: true,
    };
    await prisma.product.upsert({ where: { slug }, update: data, create: { slug, ...data } });
  }
  for (const pin of pincodes) {
    await prisma.pincode.upsert({ where: { code: pin.code }, update: { ...pin, active: true }, create: pin });
  }
  await upsertUser("WoodNest Admin", process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "ADMIN");
  await seedSampleReviews();
  await upsertUser("Demo Shopper", process.env.SEED_SHOPPER_EMAIL, process.env.SEED_SHOPPER_PASSWORD, "USER");

  const counts = await Promise.all([
    prisma.product.count(),
    prisma.pincode.count({ where: { active: true } }),
    prisma.product.groupBy({ by: ["room"], _count: true }),
  ]);
  console.log(`Products: ${counts[0]}, active pincodes: ${counts[1]}`);
  console.log("Per room:", counts[2].map((r) => `${r.room} ${r._count}`).join(", "));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
