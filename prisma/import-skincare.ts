import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// أضف تصنيفات ثانية هون لو بدك
const SOURCES = [{ apiCategory: "skin-care", category: "SKINCARE" as const }];

type ApiProduct = {
  title: string;
  description: string;
  price: number;
  stock: number;
  tags?: string[];
  images?: string[];
  thumbnail?: string;
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const TYPES = ["Serum", "Cleanser", "Moisturizer", "Sunscreen", "Toner", "Mask", "Cream", "Lotion", "Oil", "Scrub"];

function inferType(title: string, tags: string[] = []) {
  const text = `${title} ${tags.join(" ")}`.toLowerCase();
  return TYPES.find((t) => text.includes(t.toLowerCase())) ?? "Skincare";
}

// قيم افتراضية لأغراض الـ demo (الـ API ما فيه أنواع بشرة)
function demoSkinTypes(type: string): string[] {
  switch (type) {
    case "Cleanser":
      return ["oily", "combination", "sensitive"];
    case "Moisturizer":
    case "Cream":
    case "Lotion":
      return ["dry", "sensitive", "combination"];
    case "Mask":
    case "Scrub":
      return ["oily", "combination"];
    case "Serum":
    case "Sunscreen":
    case "Toner":
      return ["oily", "dry", "combination", "sensitive"];
    default:
      return [];
  }
}

async function main() {
  const taken = new Set((await prisma.product.findMany({ select: { slug: true } })).map((p) => p.slug));
  const rows = [];

  for (const src of SOURCES) {
    const res = await fetch(`https://dummyjson.com/products/category/${src.apiCategory}?limit=100`, {
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) {
      console.warn(`Skipping ${src.apiCategory}: HTTP ${res.status}`);
      continue;
    }
    const { products } = (await res.json()) as { products: ApiProduct[] };
    console.log(`${src.apiCategory}: ${products.length} products from API`);

    for (const p of products) {
      const price = Math.round(p.price * 100);
      const image = p.images?.[0] ?? p.thumbnail;
      if (!p.title || !image || !(price > 0)) continue;

      let slug = slugify(p.title);
      if (!slug) continue;
      for (let n = 2; taken.has(slug); n++) slug = `${slugify(p.title)}-${n}`;
      taken.add(slug);

      const type = inferType(p.title, p.tags);

      rows.push({
        slug,
        name: p.title,
        category: src.category,
        type,
        price,
        description: p.description?.length >= 10 ? p.description : `${p.title}.`,
        images: (p.images?.length ? p.images : [image]).slice(0, 4),
        skinTypes: demoSkinTypes(type),
        stock: Math.max(0, Math.round(p.stock ?? 30)),
        featured: false,
      });
    }
  }

  const result = await prisma.product.createMany({ data: rows, skipDuplicates: true });
  console.log(`Imported ${result.count} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());