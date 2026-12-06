import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { CATALOG, groupTypes, type CategoryKey } from "@/lib/catalog";
import { getWishlistIds } from "@/lib/wishlist";
import { Search, X } from "lucide-react";
import FilterSheet from "@/components/FilterSheet";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 12;

export const metadata: Metadata = { title: "Shop" };

const CATEGORIES = Object.keys(CATALOG) as CategoryKey[];
const SKIN_TYPES = ["oily", "dry", "combination", "sensitive"];

type SP = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v;
const list = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];
const toCents = (v: string | undefined) =>
  v && !isNaN(Number(v)) ? Math.round(Number(v) * 100) : undefined;

function orderFor(sort: string | undefined) {
  switch (sort) {
    case "price-asc":
      return [{ price: "asc" as const }, { id: "asc" as const }];
    case "price-desc":
      return [{ price: "desc" as const }, { id: "desc" as const }];
    case "newest":
      return [{ createdAt: "desc" as const }, { id: "asc" as const }];
    default:
      return [
        { featured: "desc" as const },
        { createdAt: "desc" as const },
        { id: "asc" as const },
      ];
  }
}

async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;

  const category = CATEGORIES.find(
    (c) => c.toLowerCase() === first(sp.category),
  );
  const showSkin = !category || category === "SKINCARE";
  const skin = showSkin
    ? list(sp.skin).filter((s) => SKIN_TYPES.includes(s))
    : [];
  const q = first(sp.q)?.trim();
  const sort = first(sp.sort);
  const min = toCents(first(sp.min));
  const max = toCents(first(sp.max));

  // types that exist in the selected category (for the custom filters)
  const typeRows = category
    ? await prisma.product.groupBy({
        by: ["type"],
        where: { category },
        _count: { _all: true },
        orderBy: { type: "asc" },
      })
    : [];
  const counts = new Map(typeRows.map((r) => [r.type, r._count._all]));
  const groups = category
    ? groupTypes(
        category,
        typeRows.map((r) => r.type),
      )
    : [];
  // ignore types from another category if they linger in the URL
  const types = list(sp.type).filter((t) => counts.has(t));

  const where = {
    ...(category ? { category } : {}),
    ...(types.length > 0 ? { type: { in: types } } : {}),
    ...(skin.length > 0 ? { skinTypes: { hasSome: skin } } : {}),
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
    ...(min !== undefined || max !== undefined
      ? {
          price: {
            ...(min !== undefined ? { gte: min } : {}),
            ...(max !== undefined ? { lte: max } : {}),
          },
        }
      : {}),
  };

  const total = await prisma.product.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(first(sp.page)) || 1), totalPages);

  const products = await prisma.product.findMany({
    where,
    orderBy: orderFor(sort),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  // link to a given page, keeping all filters
  const href = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      if (k === "page" || v === undefined) continue;
      for (const val of Array.isArray(v) ? v : [v])
        if (val) params.append(k, val);
    }
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return `/shop${s ? `?${s}` : ""}`;
  };
  const saved = await getWishlistIds();

  const title = category ? CATALOG[category].label : "All products";
  const activeCount =
    (category ? 1 : 0) +
    types.length +
    skin.length +
    (min !== undefined ? 1 : 0) +
    (max !== undefined ? 1 : 0) +
    (sort && sort !== "featured" ? 1 : 0);
  const input =
    "w-full rounded-lg border border-cocoa/30 bg-cream px-3 py-2 text-sm";
  const row = "flex items-center gap-2 py-1.5";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <h1 className="font-display text-5xl motion-safe:animate-rise">
        {title}
      </h1>
      <p className="mt-1 text-sm">
          {total} {total === 1 ? "product" : "products"}
          {totalPages > 1 && (
            <>
              {" "}
              · Page {page} of {totalPages}
            </>
          )}
        </p>

      <div className="mt-10 flex flex-col gap-8 md:flex-row">
        <form method="get" className="w-full shrink-0 text-sm md:w-60">
          <FilterSheet
            activeCount={activeCount}
            search={
              <div>
                <label
                  htmlFor="q"
                  className="sr-only md:not-sr-only md:mb-1 md:block md:font-semibold"
                >
                  Search
                </label>
                <div className="relative">
                  <Search
                    size={18}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    id="q"
                    name="q"
                    type="search"
                    defaultValue={q}
                    placeholder="Search products..."
                    className={`${input} min-h-11 pl-10 md:min-h-0`}
                  />
                </div>
              </div>
            }
          >
            <fieldset>
              <legend className="mb-2 font-semibold">Category</legend>
              {[
                { v: "", l: "All" },
                ...CATEGORIES.map((c) => ({
                  v: c.toLowerCase(),
                  l: CATALOG[c].label,
                })),
              ].map((o) => (
                <label key={o.v} className={row}>
                  <input
                    type="radio"
                    name="category"
                    value={o.v}
                    defaultChecked={(category?.toLowerCase() ?? "") === o.v}
                  />
                  {o.l}
                </label>
              ))}
              {!category && (
                <p className="mt-1 text-xs">
                  Pick a category, then Apply, to filter by type.
                </p>
              )}
            </fieldset>

            {groups.map((g) => (
              <fieldset key={g.label}>
                <legend className="mb-2 font-semibold">{g.label}</legend>
                {g.types.map((t) => (
                  <label key={t} className={row}>
                    <input
                      type="checkbox"
                      name="type"
                      value={t}
                      defaultChecked={types.includes(t)}
                    />
                    {t} <span className="text-xs">({counts.get(t)})</span>
                  </label>
                ))}
              </fieldset>
            ))}

            {showSkin && (
              <fieldset>
                <legend className="mb-2 font-semibold">Skin type</legend>
                {SKIN_TYPES.map((s) => (
                  <label key={s} className={`${row} capitalize`}>
                    <input
                      type="checkbox"
                      name="skin"
                      value={s}
                      defaultChecked={skin.includes(s)}
                    />
                    {s}
                  </label>
                ))}
              </fieldset>
            )}

            <fieldset>
              <legend className="mb-2 font-semibold">Price (USD)</legend>
              <div className="flex gap-2">
                <input
                  name="min"
                  type="number"
                  min="0"
                  placeholder="Min"
                  aria-label="Minimum price"
                  defaultValue={first(sp.min)}
                  className={input}
                />
                <input
                  name="max"
                  type="number"
                  min="0"
                  placeholder="Max"
                  aria-label="Maximum price"
                  defaultValue={first(sp.max)}
                  className={input}
                />
              </div>
            </fieldset>

            <div>
              <label htmlFor="sort" className="mb-1 block font-semibold">
                Sort by
              </label>
              <select
                id="sort"
                name="sort"
                defaultValue={sort ?? "featured"}
                className={input}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="newest">Newest</option>
              </select>
            </div>

            <div className="sticky bottom-0 -mx-5 flex items-center gap-3 border-t border-sand bg-cream px-5 py-4 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
              <button className="min-h-11 rounded-full bg-cocoa px-6 text-cream transition duration-200 hover:bg-cocoa-deep active:scale-95">
                Apply
              </button>
              <Link
                href="/shop"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-cocoa/30 px-5 text-sm font-medium transition duration-200 hover:border-cocoa hover:bg-sand active:scale-95"
              >
                <X size={16} aria-hidden="true" />
                Clear
              </Link>
            </div>
          </FilterSheet>
        </form>

        <div className="flex-1">
          {products.length === 0 ? (
            <div className="rounded-2xl bg-sand p-10 text-center">
              <p className="font-display text-2xl">
                No products match your filters
              </p>
              <p className="mt-2 text-sm">
                Try removing a filter or searching for something else.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-cocoa px-8 text-cream transition duration-200 hover:bg-cocoa-deep active:scale-95"
              >
                <X size={16} aria-hidden="true" />
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-8 lg:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} saved={saved.has(p.id)} />
              ))}
            </div>
          )}
          <Pagination page={page} totalPages={totalPages} href={href} />
        </div>
      </div>
    </div>
  );
}

function ShopSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <div className="h-12 w-64 animate-pulse rounded-lg bg-sand" />
      <div className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="aspect-4/5 animate-pulse rounded-2xl bg-sand"
          />
        ))}
      </div>
    </div>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <Shop searchParams={searchParams} />
    </Suspense>
  );
}
