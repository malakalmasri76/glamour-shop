import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const API = "https://makeup-api.herokuapp.com/api/v1/products.json";
const TYPES = ["lipstick", "foundation", "blush", "mascara", "eyeliner", "eyeshadow"];
const PER_TYPE = 8;

type ApiProduct = {
  brand: string | null;
  name: string | null;
  price: string | null;
  description: string | null;
  api_featured_image: string | null;
  product_type: string;
  product_colors: { hex_value: string; colour_name: string | null }[] | null;
};

const title = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const httpsUrl = (u: string) => (u.startsWith("//") ? `https:${u}` : u.replace(/^http:\/\//, "https://"));
const clean = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

async function imageWorks(url: string) {
  try {
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(8000) });
    return res.ok && (res.headers.get("content-type") ?? "").startsWith("image/");
  } catch {
    return false;
  }
}

async function main() {
  const taken = new Set((await prisma.product.findMany({ select: { slug: true } })).map((p) => p.slug));
  const rows = [];

  for (const type of TYPES) {
    const res = await fetch(`${API}?product_type=${type}`, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) {
      console.warn(`Skipping ${type}: HTTP ${res.status}`);
      continue;
    }
    const data = (await res.json()) as ApiProduct[];
    let count = 0;

    for (const p of data) {
      if (count >= PER_TYPE) break;

      const price = Math.round(parseFloat(p.price ?? "0") * 100);
      if (!p.name || !p.api_featured_image || !(price > 0)) continue;

      const image = httpsUrl(p.api_featured_image);
      if (!(await imageWorks(image))) continue;

      const name = clean(`${p.brand ? title(p.brand) + " " : ""}${p.name}`);
      let slug = slugify(name);
      if (!slug) continue;
      for (let n = 2; taken.has(slug); n++) slug = `${slugify(name)}-${n}`;
      taken.add(slug);

      const seen = new Set<string>();
      const shades = (p.product_colors ?? [])
        .filter((c) => /^#[0-9a-f]{6}$/i.test(c.hex_value) && !seen.has(c.hex_value.toUpperCase()))
        .slice(0, 12)
        .map((c, i) => {
          seen.add(c.hex_value.toUpperCase());
          return { name: clean(c.colour_name ?? "") || `Shade ${i + 1}`, hex: c.hex_value.toUpperCase() };
        });

      const description = clean(p.description ?? "").slice(0, 300);

      rows.push({
        slug,
        name,
        category: "MAKEUP" as const,
        type: title(p.product_type.replace(/_/g, " ")),
        price,
        description: description.length >= 10 ? description : `${name}.`,
        images: [image],
        skinTypes: [] as string[],
        shades,
        stock: 30,
        featured: false,
      });
      count++;
    }
    console.log(`${type}: ${count} products`);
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

