import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

type Cat = "SKINCARE" | "MAKEUP" | "TOOLS";
type Shade = { name: string; hex: string };

const ALL = ["oily", "dry", "combination", "sensitive"];
const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const p = (
  name: string,
  category: Cat,
  type: string,
  price: number,
  description: string,
  skinTypes: string[] = [],
  shades?: Shade[],
  featured = false
) => ({
  slug: slug(name),
  name,
  category,
  type,
  price,
  description,
  skinTypes,
  shades,
  featured,
  images: [] as string[],
});

const products = [
  // Skincare
  p("Gentle Gel Cleanser", "SKINCARE", "Cleanser", 1800, "A soft gel cleanser that removes oil and makeup without stripping the skin.", ["oily", "combination", "sensitive"]),
  p("Creamy Milk Cleanser", "SKINCARE", "Cleanser", 1900, "A comforting milk cleanser for dry, tight-feeling skin.", ["dry", "sensitive"]),
  p("Barrier Repair Serum", "SKINCARE", "Serum", 3400, "Ceramides and niacinamide to calm redness and strengthen the skin barrier.", ["dry", "sensitive", "combination"], undefined, true),
  p("Niacinamide 10% Serum", "SKINCARE", "Serum", 2200, "Helps balance oil and refine the look of pores.", ["oily", "combination"]),
  p("Vitamin C Brightening Serum", "SKINCARE", "Serum", 3600, "A stable vitamin C formula for a brighter, more even tone.", ["oily", "dry", "combination"]),
  p("Hyaluronic Hydration Serum", "SKINCARE", "Serum", 2800, "Lightweight, multi-weight hydration for every skin type.", ALL),
  p("Cloud Moisturizer", "SKINCARE", "Moisturizer", 2900, "A rich, whipped cream that locks in moisture all day.", ["dry", "sensitive"]),
  p("Oil-Free Gel Moisturizer", "SKINCARE", "Moisturizer", 2600, "A fresh gel texture that hydrates without shine.", ["oily", "combination"]),
  p("Night Recovery Cream", "SKINCARE", "Moisturizer", 3800, "An overnight cream that supports skin repair while you sleep.", ["dry", "combination"]),
  p("Daily SPF 50 Fluid", "SKINCARE", "Sunscreen", 2600, "An invisible, lightweight sunscreen made for daily wear.", ALL, undefined, true),
  p("Tinted Mineral SPF 30", "SKINCARE", "Sunscreen", 2900, "Mineral protection with a sheer tint that evens out skin.", ["sensitive", "dry", "combination"]),
  p("Soothing Toner", "SKINCARE", "Toner", 2000, "An alcohol-free toner that calms and preps skin for the next step.", ["sensitive", "dry"]),
  // Makeup
  p("Soft Focus Foundation", "MAKEUP", "Foundation", 3200, "A natural-finish foundation with buildable coverage.", [], [
    { name: "Ivory", hex: "#F3D9C4" }, { name: "Sand", hex: "#E2BC9B" },
    { name: "Honey", hex: "#C99872" }, { name: "Cocoa", hex: "#8A5A3C" },
  ], true),
  p("Velvet Lip Tint", "MAKEUP", "Lipstick", 1800, "A comfortable, long-wearing tint with a soft velvet finish.", [], [
    { name: "Rosewood", hex: "#A4545C" }, { name: "Coral", hex: "#E2725B" },
    { name: "Berry", hex: "#7B2D4A" }, { name: "Nude", hex: "#C98F82" },
  ], true),
  p("Cream Blush Stick", "MAKEUP", "Blush", 2400, "A blendable cream blush for a natural flush.", [], [
    { name: "Peach", hex: "#F4A58A" }, { name: "Rose", hex: "#E58B9A" },
    { name: "Mauve", hex: "#B36B8A" },
  ]),
  p("Volume Mascara", "MAKEUP", "Mascara", 2100, "Lifts and separates lashes with no clumps or flaking.", [], [
    { name: "Black", hex: "#1F1A19" },
  ]),
  p("Sculpt Brow Gel", "MAKEUP", "Brow", 1700, "A tinted gel that shapes and sets brows all day.", [], [
    { name: "Blonde", hex: "#B9966B" }, { name: "Brown", hex: "#6B4A32" },
    { name: "Black", hex: "#2B2320" },
  ]),
  p("Skin Tint Concealer", "MAKEUP", "Concealer", 2300, "A lightweight concealer that covers without creasing.", [], [
    { name: "Light", hex: "#EBCBB0" }, { name: "Medium", hex: "#D1A482" },
    { name: "Deep", hex: "#9A6745" },
  ]),
  // Tools
  p("Soft Blending Sponge", "TOOLS", "Sponge", 1200, "A bouncy sponge for a seamless, airbrushed base."),
  p("Everyday Brush Set", "TOOLS", "Brushes", 3600, "Five essential brushes for face and eyes, with a travel pouch."),
];

async function main() {
  const result = await prisma.product.createMany({
    data: products,
    skipDuplicates: true, // skips products that already exist (matched by slug)
  });
  console.log(`Restored ${result.count} of ${products.length} seed products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());