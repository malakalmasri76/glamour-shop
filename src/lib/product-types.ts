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
};

export function getShades(p: Pick<CardProduct, "shades">): Shade[] {
  return Array.isArray(p.shades) ? (p.shades as Shade[]) : [];
}