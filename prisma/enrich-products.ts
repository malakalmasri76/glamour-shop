import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const HOUSE_BRAND = "Glamour";

// منتجات الـ seed وسكربت الشعر والجسم
const OWN_SLUGS = new Set([
  "gentle-gel-cleanser", "creamy-milk-cleanser", "barrier-repair-serum", "niacinamide-10-serum",
  "vitamin-c-brightening-serum", "hyaluronic-hydration-serum", "cloud-moisturizer",
  "oil-free-gel-moisturizer", "night-recovery-cream", "daily-spf-50-fluid", "tinted-mineral-spf-30",
  "soothing-toner", "soft-focus-foundation", "velvet-lip-tint", "cream-blush-stick", "volume-mascara",
  "sculpt-brow-gel", "skin-tint-concealer", "soft-blending-sponge", "everyday-brush-set",
  "repair-shampoo", "hydrating-conditioner", "argan-hair-oil", "deep-repair-hair-mask",
  "shea-body-lotion", "soft-cleansing-body-wash", "sugar-body-scrub", "nourishing-hand-cream",
]);

// طريقة استخدام عامة حسب نوع المنتج
const HOW_TO: Record<string, string[]> = {
  Cleanser: ["Wet your face with lukewarm water.", "Massage a small amount onto skin for 30 to 60 seconds.", "Rinse well and pat dry."],
  Toner: ["After cleansing, apply to a cotton pad or clean hands.", "Sweep or press gently over face and neck.", "Follow with serum and moisturizer."],
  Serum: ["Apply 2 to 3 drops to clean, slightly damp skin.", "Press gently into face and neck.", "Follow with moisturizer, and SPF in the morning."],
  Moisturizer: ["Warm a small amount between your fingertips.", "Smooth over face and neck after serum.", "Use morning and night."],
  Cream: ["Warm a small amount between your fingertips.", "Smooth over face and neck.", "Use morning and night."],
  Sunscreen: ["Apply generously as the last step of your morning routine.", "Use about two finger lengths for face and neck.", "Reapply every two hours when outdoors."],
  Mask: ["Apply an even layer to clean skin.", "Leave on for 10 minutes.", "Rinse off with lukewarm water."],
  Lotion: ["Apply to clean, dry skin after showering.", "Massage in until absorbed."],
  "Body Lotion": ["Apply to clean, dry skin after showering.", "Massage in until absorbed."],
  "Body Wash": ["Lather a small amount on wet skin.", "Rinse thoroughly."],
  "Body Scrub": ["Massage onto damp skin in circular motions.", "Rinse and pat dry. Use 1 to 2 times a week."],
  "Hand Cream": ["Apply a small amount to hands and cuticles whenever needed."],
  Shampoo: ["Massage into wet hair and scalp.", "Rinse thoroughly, and repeat if needed."],
  Conditioner: ["After shampooing, apply to mid-lengths and ends.", "Leave for 1 to 2 minutes, then rinse."],
  "Hair Oil": ["Warm 2 to 3 drops between your palms.", "Smooth through damp or dry ends."],
  "Hair Mask": ["Apply to clean, damp hair from mid-lengths to ends.", "Leave for 5 to 10 minutes, then rinse. Use weekly."],
  Foundation: ["Start with moisturized skin.", "Apply a small amount with a sponge or brush, blending outward.", "Build coverage where needed."],
  Concealer: ["Dot under the eyes or on blemishes.", "Blend with a fingertip or sponge."],
  Blush: ["Smile and apply to the apples of the cheeks.", "Blend upward and build gradually."],
  Lipstick: ["Apply from the center of the lips outward.", "Blot and reapply for more intensity."],
  Mascara: ["Wiggle the wand from root to tip.", "Add a second coat for more volume."],
  Eyeliner: ["Draw a thin line along the upper lash line, from the inner corner outward.", "Smudge or sharpen to your preference."],
  Eyeshadow: ["Apply a light shade over the lid as a base.", "Add a deeper shade to the crease and blend well."],
  Brow: ["Brush brows upward.", "Comb the gel through following your natural shape."],
  Sponge: ["Dampen the sponge and squeeze out the excess water.", "Bounce gently over skin to blend.", "Wash after each use."],
  Brushes: ["Use the larger brushes for powders and blush.", "Use the smaller brushes for eyes and details.", "Wash regularly with mild soap."],
};

// قوائم مكونات نموذجية لمنتجات Glamour فقط (بيانات تجريبية)
const INGREDIENTS: Record<string, string> = {
  Cleanser: "Water, Glycerin, Coco-Glucoside, Panthenol, Allantoin, Citric Acid, Phenoxyethanol.",
  Toner: "Water, Glycerin, Panthenol, Centella Asiatica Extract, Sodium Hyaluronate, Phenoxyethanol.",
  Serum: "Water, Glycerin, Propanediol, Panthenol, Sodium Hyaluronate, Phenoxyethanol.",
  Moisturizer: "Water, Glycerin, Squalane, Shea Butter, Ceramide NP, Panthenol, Phenoxyethanol.",
  Shampoo: "Water, Sodium Cocoyl Isethionate, Cocamidopropyl Betaine, Glycerin, Panthenol, Citric Acid, Fragrance.",
  Conditioner: "Water, Cetearyl Alcohol, Behentrimonium Chloride, Glycerin, Panthenol, Fragrance.",
  "Hair Oil": "Argania Spinosa Kernel Oil, Cyclopentasiloxane, Tocopherol, Fragrance.",
  "Hair Mask": "Water, Cetearyl Alcohol, Shea Butter, Glycerin, Panthenol, Argania Spinosa Kernel Oil, Fragrance.",
  "Body Lotion": "Water, Shea Butter, Glycerin, Cetearyl Alcohol, Dimethicone, Phenoxyethanol, Fragrance.",
  "Body Wash": "Water, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Glycerin, Citric Acid, Fragrance.",
  "Body Scrub": "Sucrose, Caprylic/Capric Triglyceride, Shea Butter, Tocopherol, Fragrance.",
  "Hand Cream": "Water, Shea Butter, Glycerin, Cetearyl Alcohol, Panthenol, Phenoxyethanol.",
};
const INGREDIENTS_BY_SLUG: Record<string, string> = {
  "barrier-repair-serum": "Water, Glycerin, Niacinamide, Ceramide NP, Ceramide AP, Cholesterol, Panthenol, Sodium Hyaluronate, Phenoxyethanol.",
  "niacinamide-10-serum": "Water, Niacinamide, Zinc PCA, Glycerin, Propanediol, Phenoxyethanol.",
  "vitamin-c-brightening-serum": "Water, Ascorbyl Glucoside, Glycerin, Ferulic Acid, Tocopherol, Phenoxyethanol.",
  "hyaluronic-hydration-serum": "Water, Sodium Hyaluronate, Glycerin, Panthenol, Phenoxyethanol.",
};

// عروض تجريبية: slug -> نسبة الخصم التقريبية
const OFFERS: Record<string, number> = {
  "barrier-repair-serum": 15,
  "cloud-moisturizer": 20,
  "velvet-lip-tint": 25,
  "hyaluronic-hydration-serum": 10,
  "soft-focus-foundation": 20,
  "night-recovery-cream": 30,
  "volume-mascara": 15,
  "everyday-brush-set": 25,
};

const NEW_SLUGS = [
  "niacinamide-10-serum", "vitamin-c-brightening-serum", "cream-blush-stick", "skin-tint-concealer",
  "sculpt-brow-gel", "argan-hair-oil", "deep-repair-hair-mask", "sugar-body-scrub",
];

type BrandHit = { brand: string; prefixed: boolean };

const norm = (s: string) =>
  s.toLowerCase().replace(/&[a-z0-9#]+;/g, "").replace(/[^a-z0-9]+/g, "");
const title = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// الماركات للمنتجات المستوردة، من نفس الـ APIs اللي استوردناها منها
async function loadBrands(): Promise<Map<string, BrandHit>> {
  const map = new Map<string, BrandHit>();

  for (const type of ["lipstick", "foundation", "blush", "mascara", "eyeliner", "eyeshadow"]) {
    try {
      const res = await fetch(`https://makeup-api.herokuapp.com/api/v1/products.json?product_type=${type}`, {
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { brand: string | null; name: string | null }[];
      for (const p of data) {
        if (p.brand && p.name) map.set(norm(`${p.brand} ${p.name}`), { brand: title(p.brand), prefixed: true });
      }
    } catch {
      console.warn(`Could not load brands for ${type}, skipping`);
    }
  }

  try {
    const res = await fetch("https://dummyjson.com/products/category/skin-care?limit=100", {
      signal: AbortSignal.timeout(30000),
    });
    if (res.ok) {
      const { products } = (await res.json()) as { products: { title: string; brand?: string }[] };
      for (const p of products) {
        if (p.brand) map.set(norm(p.title), { brand: p.brand, prefixed: false });
      }
    }
  } catch {
    console.warn("Could not load skincare brands, skipping");
  }

  return map;
}

async function main() {
  const brands = await loadBrands();
  const products = await prisma.product.findMany();
  let touched = 0;

  for (const p of products) {
    const data: { brand?: string; name?: string; howToUse?: string; ingredients?: string } = {};
    const own = OWN_SLUGS.has(p.slug);

    if (!p.brand) {
      if (own) {
        data.brand = HOUSE_BRAND;
      } else {
        const hit = brands.get(norm(p.name));
        if (hit) {
          data.brand = hit.brand;
          if (hit.prefixed) {
            // الماركة صارت فوق الاسم، فنشيلها من الاسم عشان ما تتكرر
            const stripped = p.name.replace(new RegExp(`^${escapeRe(hit.brand)}\\s+`, "i"), "").trim();
            if (stripped.length >= 3) data.name = stripped;
          }
        }
      }
    }

    if (!p.howToUse && HOW_TO[p.type]) data.howToUse = HOW_TO[p.type].join("\n");

    if (!p.ingredients && own) {
      const text = INGREDIENTS_BY_SLUG[p.slug] ?? INGREDIENTS[p.type];
      if (text) data.ingredients = text;
    }

    if (Object.keys(data).length > 0) {
      await prisma.product.update({ where: { id: p.id }, data });
      touched++;
    }
  }
  console.log(`Updated ${touched} of ${products.length} products`);

  for (const [slug, pct] of Object.entries(OFFERS)) {
    const p = await prisma.product.findUnique({ where: { slug } });
    if (!p || p.compareAtPrice) continue;
    const old = Math.round(p.price / (1 - pct / 100) / 100) * 100; // لأقرب دولار
    if (old > p.price) await prisma.product.update({ where: { id: p.id }, data: { compareAtPrice: old } });
  }

  const flagged = await prisma.product.updateMany({ where: { slug: { in: NEW_SLUGS } }, data: { isNew: true } });
  console.log(`Offers set, ${flagged.count} products marked as new`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());