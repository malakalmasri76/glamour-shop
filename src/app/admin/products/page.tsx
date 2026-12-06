/* eslint-disable @next/next/no-img-element */
import { Suspense } from "react";
import Link from "next/link";
import { Pencil, Search, X } from "lucide-react";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { CATALOG, type CategoryKey } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import AdminShell from "@/components/AdminShell";
import DeleteProductButton from "@/components/DeleteProductButton";

const CATEGORIES = Object.keys(CATALOG) as CategoryKey[];
const PAGE_SIZE = 20;

type SP = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const pill =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-cocoa/30 px-5 text-sm font-medium transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95";
const pillDisabled =
  "inline-flex min-h-10 items-center rounded-full border border-cocoa/15 px-5 text-sm font-medium opacity-40";

async function ProductsContent({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;

  const q = first(sp.q)?.trim();
  const category = CATEGORIES.find((c) => c.toLowerCase() === first(sp.category));

  const where = {
    ...(category ? { category } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { type: { contains: q, mode: "insensitive" as const } },
            { slug: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const total = await prisma.product.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(first(sp.page)) || 1), totalPages);

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  // link to a given page, keeping the search and filter
  const href = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category.toLowerCase());
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return `/admin/products${s ? `?${s}` : ""}`;
  };

  const filtered = Boolean(q || category);

  return (
    <>
      <form method="get" className="mb-6 flex flex-wrap items-center gap-3">
        <div className="min-w-56 flex-1">
          <label htmlFor="q" className="sr-only">Search products</label>
          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
            />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search by name, type or slug..."
              className="min-h-11 w-full rounded-full border border-cocoa/30 bg-cream pl-11 pr-4 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="category" className="sr-only">Category</label>
          <select
            id="category"
            name="category"
            defaultValue={category?.toLowerCase() ?? ""}
            className="min-h-11 rounded-full border border-cocoa/30 bg-cream px-4 text-sm"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c.toLowerCase()}>{CATALOG[c].label}</option>
            ))}
          </select>
        </div>

        <button className="min-h-11 rounded-full bg-cocoa px-6 text-sm text-cream transition duration-200 hover:bg-cocoa-deep active:scale-95">
          Search
        </button>

        {filtered && (
          <Link href="/admin/products" className={pill}>
            <X size={16} aria-hidden="true" />
            Clear
          </Link>
        )}

        <Link
          href="/admin/products/new"
          className="ml-auto inline-flex min-h-11 items-center rounded-full bg-cocoa px-6 text-sm text-cream transition duration-200 hover:bg-cocoa-deep active:scale-95"
        >
          + New product
        </Link>
      </form>

      <p className="mb-4 text-sm" aria-live="polite">
        {total} {total === 1 ? "product" : "products"}
        {q ? <> matching &ldquo;{q}&rdquo;</> : null}
        {category ? <> in {CATALOG[category].label}</> : null}
      </p>

      {products.length === 0 ? (
        <div className="rounded-3xl bg-sand p-10 text-center">
          <p className="font-display text-2xl">No products found</p>
          <p className="mt-2 text-sm">Try a different word or clear the filters.</p>
          {filtered && (
            <Link href="/admin/products" className={`${pill} mt-6`}>
              <X size={16} aria-hidden="true" />
              Clear filters
            </Link>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-sand border-y border-sand">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-blush/40">
                {p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-48 flex-1">
                <div className="font-semibold">{p.name}</div>
                <div className="text-sm capitalize">
                  {p.type} · {p.category.toLowerCase()}
                </div>
              </div>
              <div className="w-20 text-sm font-semibold">{formatPrice(p.price)}</div>
              <div className={`w-24 text-sm ${p.stock <= 10 ? "font-semibold text-red-800" : ""}`}>
                {p.stock} in stock
              </div>
              <div className="flex items-center gap-2">
                <Link href={`/admin/products/${p.id}/edit`} className={pill}>
                  <Pencil size={16} aria-hidden="true" />
                  Edit
                </Link>
                <DeleteProductButton id={p.id} name={p.name} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4 text-sm">
          {page > 1 ? (
            <Link href={href(page - 1)} className={pill}>Previous</Link>
          ) : (
            <span className={pillDisabled}>Previous</span>
          )}
          <span>
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link href={href(page + 1)} className={pill}>Next</Link>
          ) : (
            <span className={pillDisabled}>Next</span>
          )}
        </nav>
      )}
    </>
  );
}

export default function AdminProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <AdminShell title="Products">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
        <ProductsContent searchParams={searchParams} />
      </Suspense>
    </AdminShell>
  );
}