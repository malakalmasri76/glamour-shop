/* eslint-disable @next/next/no-img-element */
import { Suspense } from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import AdminShell from "@/components/AdminShell";
import DeleteProductButton from "@/components/DeleteProductButton";
import { Pencil } from "lucide-react";

async function ProductsContent() {
  await requireAdmin();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <Link
        href="/admin/products/new"
        className="mb-6 inline-flex min-h-11 items-center rounded-full bg-cocoa px-6 text-sm text-cream hover:bg-cocoa-deep"
      >
        + New product
      </Link>

      <ul className="divide-y divide-sand border-y border-sand">
        {products.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
            <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-blush/40">
              {p.images[0] && (
                <img
                  src={p.images[0]}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-48 flex-1">
              <div className="font-semibold">{p.name}</div>
              <div className="text-sm capitalize">
                {p.type} · {p.category.toLowerCase()}
              </div>
            </div>
            <div className="w-20 text-sm font-semibold">
              {formatPrice(p.price)}
            </div>
            <div
              className={`w-20 text-sm ${p.stock <= 10 ? "font-semibold text-red-800" : ""}`}
            >
              {p.stock} in stock
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/products/${p.id}/edit`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-cocoa/30 px-4 text-sm font-medium transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95"
              >
                <Pencil size={16} aria-hidden="true" />
                Edit
              </Link>
              <DeleteProductButton id={p.id} name={p.name} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <AdminShell title="Products">
      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}
      >
        <ProductsContent />
      </Suspense>
    </AdminShell>
  );
}
