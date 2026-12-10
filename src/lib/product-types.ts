export type Shade = { name: string; hex: string };

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  type: string;
  price: number;
  description: string;
  images: string[];
  stock: number;
  skinTypes: string[];
  shades?: unknown;
  brand?: string | null;
  compareAtPrice?: number | null;
  featured?: boolean;
  isNew?: boolean;
};

export function getShades(p: Pick<CardProduct, "shades">): Shade[] {
  return Array.isArray(p.shades) ? (p.shades as Shade[]) : [];
}

// نسبة الخصم بس لما يكون في سعر قديم أعلى من الحالي
export function discountPercent(p: Pick<CardProduct, "price" | "compareAtPrice">): number | null {
  if (!p.compareAtPrice || p.compareAtPrice <= p.price) return null;
  return Math.round((1 - p.price / p.compareAtPrice) * 100);
}

// أقصى شارتين: خصم، Best Seller، New (بهالترتيب)
export function badgesFor(p: Pick<CardProduct, "price" | "compareAtPrice" | "featured" | "isNew">) {
  const out: { label: string; className: string }[] = [];
  const off = discountPercent(p);
  if (off) out.push({ label: `-${off}%`, className: "bg-cocoa text-cream" });
  if (p.featured) out.push({ label: "Best Seller", className: "bg-gold text-cocoa-deep" });
  if (p.isNew) out.push({ label: "New", className: "bg-blush text-cocoa-deep" });
  return out.slice(0, 2);
}