"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { assertAdmin } from "@/lib/admin";

type Result = { error: string } | undefined;

const SKIN_TYPES = ["oily", "dry", "combination", "sensitive"] as const;

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is too short"),
  type: z.string().trim().min(2, "Enter a product type, e.g. Serum"),
  description: z.string().trim().min(10, "Description is too short"),
  category: z.enum(["SKINCARE", "MAKEUP", "TOOLS", "HAIRCARE"]),
  price: z.coerce.number().min(0.5, "Price must be at least 0.50").max(10000),
  stock: z.coerce.number().int("Stock must be a whole number").min(0).max(100000),
  featured: z.boolean(),
  skinTypes: z.array(z.enum(SKIN_TYPES)),
  images: z
  .array(
    z
      .string()
      .refine(
        (u) => u.startsWith("https://") || /^\/[\w\-./]+$/.test(u),
        "Image must be an https URL or a path like /products/name.jpg"
      )
  )
  .max(6),
  brand: z.string().trim().max(60),
  oldPrice: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number().min(0.5, "Old price must be at least 0.50").max(10000).optional(),
  ),
  ingredients: z.string().trim().max(1500),
  howToUse: z.string().trim().max(1500),
  isNew: z.boolean(),
  shades: z.array(z.string().regex(/^.+\s#[0-9a-fA-F]{6}$/, "Shade format: Name #HEX (one per line)")).max(12),
}).refine((d) => d.oldPrice === undefined || d.oldPrice > d.price, {
  message: "Old price must be higher than the current price",
  path: ["oldPrice"],
});

export async function saveProduct(id: string | null, formData: FormData): Promise<Result> {
  await assertAdmin();

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    description: formData.get("description"),
    category: formData.get("category"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    featured: formData.get("featured") === "on",
    skinTypes: formData.getAll("skinTypes"),
    images: lines(formData.get("images")),
    shades: lines(formData.get("shades")),
    brand: String(formData.get("brand") ?? ""),
    oldPrice: formData.get("oldPrice"),
    ingredients: String(formData.get("ingredients") ?? ""),
    howToUse: String(formData.get("howToUse") ?? ""),
    isNew: formData.get("isNew") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const shades = d.shades.map((line) => {
    const i = line.lastIndexOf("#");
    return { name: line.slice(0, i).trim(), hex: line.slice(i).toUpperCase() };
  });

  const data = {
    name: d.name,
    type: d.type,
    description: d.description,
    category: d.category,
    price: Math.round(d.price * 100), // in cents
    stock: d.stock,
    featured: d.featured,
    skinTypes: d.skinTypes,
    images: d.images,
    shades, // empty array = no shades
    brand: d.brand || null,
    compareAtPrice: d.oldPrice !== undefined ? Math.round(d.oldPrice * 100) : null,
    ingredients: d.ingredients || null,
    howToUse: d.howToUse || null,
    isNew: d.isNew,
  };

  if (id) {
    const exists = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return { error: "Product not found" };
    await prisma.product.update({ where: { id }, data }); // the slug never changes so links stay stable
  } else {
    const base = slugify(d.name);
    if (!base) return { error: "Name must contain letters or numbers" };
    let slug = base;
    let n = 2;
    while (await prisma.product.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${base}-${n++}`;
    }
    await prisma.product.create({ data: { ...data, slug } });
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

export async function deleteProduct(id: string): Promise<Result> {
  await assertAdmin();

  const exists = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return { error: "Product not found" };

  const used = await prisma.orderItem.count({ where: { productId: id } });
  if (used > 0) return { error: "This product has orders. Set its stock to 0 instead." };

  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}