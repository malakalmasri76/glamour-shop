import { Suspense } from "react";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import AdminShell from "@/components/AdminShell";
import ProductForm from "@/components/ProductForm";

type Shade = { name: string; hex: string };
type Params = Promise<{ id: string }>;

async function EditContent({ params }: { params: Params }) {
  await requireAdmin();
  const { id } = await params;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();

  return (
    <ProductForm
      product={{
        id: product.id,
        name: product.name,
        type: product.type,
        description: product.description,
        category: product.category,
        price: product.price,
        stock: product.stock,
        featured: product.featured,
        skinTypes: product.skinTypes,
        images: product.images,
        shades: (product.shades as unknown as Shade[] | null) ?? [],
        brand: product.brand ?? "",
        compareAtPrice: product.compareAtPrice,
        ingredients: product.ingredients ?? "",
        howToUse: product.howToUse ?? "",
        isNew: product.isNew,
      }}
    />
  );
}

export default function EditProductPage({ params }: { params: Params }) {
  return (
    <AdminShell title="Edit product">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
        <EditContent params={params} />
      </Suspense>
    </AdminShell>
  );
}