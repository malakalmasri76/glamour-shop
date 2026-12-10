import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// [name, type, price in cents, description]
const items: [string, string, number, string][] = [
  ["Repair Shampoo", "Shampoo", 1600, "A gentle daily shampoo that cleanses without weighing hair down."],
  ["Hydrating Conditioner", "Conditioner", 1700, "A creamy conditioner for soft, smooth, easy-to-comb hair."],
  ["Argan Hair Oil", "Hair Oil", 2400, "A lightweight finishing oil that adds shine and tames frizz."],
  ["Deep Repair Hair Mask", "Hair Mask", 2800, "A rich weekly mask for dry and damaged-looking hair."],
  ["Shea Body Lotion", "Body Lotion", 2000, "A comforting body lotion with shea butter for all-day softness."],
  ["Soft Cleansing Body Wash", "Body Wash", 1500, "A mild, creamy body wash that leaves skin feeling clean and soft."],
  ["Sugar Body Scrub", "Body Scrub", 2200, "A sugar scrub that smooths and polishes rough skin."],
  ["Nourishing Hand Cream", "Hand Cream", 1200, "A fast-absorbing hand cream for dry hands."],
];

async function main() {
  const rows = items.map(([name, type, price, description]) => ({
    slug: slugify(name),
    name,
    type,
    price,
    description,
    category: "HAIRCARE" as const,
    images: [] as string[],
    skinTypes: [] as string[],
    stock: 40,
    featured: false,
  }));

  const res = await prisma.product.createMany({ data: rows, skipDuplicates: true });
  console.log(`Added ${res.count} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());