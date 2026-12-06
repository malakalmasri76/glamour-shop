import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import Newsletter from "@/components/Newsletter";
import { HAIRCARE_HREF } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_OVER } from "@/lib/pricing";
import { getWishlistIds } from "@/lib/wishlist";

const categories = [
  { href: "/shop?category=makeup", label: "Makeup", image: "/categories/makeup.jpg", pos: "object-center" },
  { href: "/shop?category=skincare", label: "Skincare", image: "/categories/skincare.jpg", pos: "object-[50%_75%]" },
  // No photo yet: drop public/categories/haircare.jpg and set `image` + `pos` to use one.
  { href: HAIRCARE_HREF, label: "Haircare", image: undefined, pos: "object-center" },
  { href: "/shop?category=tools", label: "Tools & brushes", image: "/categories/beauty_tools.jpg", pos: "object-bottom" },
];

const skinTypes = ["oily", "dry", "combination", "sensitive"];

// Brands we look for in the catalog. Only the ones that actually have products are shown.
const BRAND_CANDIDATES = [
  "Maybelline", "L'Oreal", "Revlon", "Covergirl", "NYX", "Dior", "Clinique",
  "Colourpop", "Milani", "Wet N Wild", "Pacifica", "Smashbox", "Almay",
];

// light colour layer that unifies the photos with the brand palette
const grade = "pointer-events-none absolute inset-0 bg-blush/25 mix-blend-multiply";

const btn =
  "inline-flex min-h-12 items-center justify-center rounded-full px-8 font-medium transition duration-200 active:scale-[0.97]";

function SectionHeading({ title, href, label = "View all" }: { title: string; href?: string; label?: string }) {
  return (
    <div className="reveal mb-8 flex items-baseline justify-between gap-4">
      <h2 className="font-display text-4xl md:text-5xl">{title}</h2>
      {href && (
        <Link href={href} className="shrink-0 text-sm underline underline-offset-4">
          {label}
        </Link>
      )}
    </div>
  );
}

function ProductGrid({
  products,
  saved,
}: {
  products: React.ComponentProps<typeof ProductCard>["product"][];
  saved: Set<string>;
}) {
  return (
    <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} saved={saved.has(p.id)} />
      ))}
    </div>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="aspect-4/5 animate-pulse rounded-2xl bg-sand" />
      ))}
    </div>
  );
}

// Most sold products (cancelled orders don't count). Falls back to featured products
// until there are enough orders.
async function BestSellers() {
  const sold = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: { order: { status: { not: "CANCELLED" } } },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 4,
  });
  const ids = sold.map((s) => s.productId);

  const [top, saved] = await Promise.all([
    ids.length > 0 ? prisma.product.findMany({ where: { id: { in: ids } } }) : Promise.resolve([]),
    getWishlistIds(),
  ]);
  const byId = new Map(top.map((p) => [p.id, p]));
  const ranked = ids.flatMap((id) => byId.get(id) ?? []);

  const fill =
    ranked.length < 4
      ? await prisma.product.findMany({
          where: { id: { notIn: ids } },
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
          take: 4 - ranked.length,
        })
      : [];
  const products = [...ranked, ...fill];

  if (products.length === 0) return <p className="text-sm">New products are coming soon.</p>;
  return <ProductGrid products={products} saved={saved} />;
}

async function NewArrivals() {
  const [products, saved] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
    getWishlistIds(),
  ]);

  if (products.length === 0) return <p className="text-sm">New products are coming soon.</p>;
  return <ProductGrid products={products} saved={saved} />;
}

async function getBrands() {
  "use cache";
  cacheLife("hours");

  const counts = await Promise.all(
    BRAND_CANDIDATES.map((b) => prisma.product.count({ where: { name: { contains: b, mode: "insensitive" } } })),
  );
  return BRAND_CANDIDATES.filter((_, i) => counts[i] > 0).slice(0, 10);
}

async function Brands() {
  const brands = await getBrands();
  if (brands.length === 0) return null;

  return (
    <section aria-labelledby="brands-title" className="mx-auto max-w-6xl px-4 pt-24 sm:px-8">
      <div className="reveal text-center">
        <h2 id="brands-title" className="font-display text-4xl md:text-5xl">
          Featured brands
        </h2>
        <p className="mt-3 text-sm">Shop by the names you already trust.</p>
      </div>
      <ul className="reveal mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-sand bg-sand sm:grid-cols-3 lg:grid-cols-5">
        {brands.map((b) => (
          <li key={b} className="bg-cream">
            <Link
              href={`/shop?q=${encodeURIComponent(b)}`}
              className="flex min-h-24 items-center justify-center px-4 text-center font-display text-2xl tracking-wide transition duration-200 hover:bg-sand"
            >
              {b}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-xs">Brand names belong to their owners.</p>
    </section>
  );
}

function Offers() {
  const circle = "pointer-events-none absolute rounded-full";

  return (
    <section aria-label="Offers and deals" className="mx-auto max-w-6xl px-4 pt-24 sm:px-8">
      <SectionHeading title="Offers" />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="reveal relative overflow-hidden rounded-4xl bg-cocoa p-8 text-cream sm:p-12 md:col-span-2">
          <div aria-hidden="true" className={`${circle} -right-16 -top-16 h-64 w-64 bg-blush/20`} />
          <div aria-hidden="true" className={`${circle} -bottom-24 right-24 h-56 w-56 bg-cream/10`} />
          <div className="relative max-w-lg">
            <p className="text-xs uppercase tracking-[0.25em]">Free delivery</p>
            <p className="mt-3 font-display text-4xl leading-tight md:text-5xl">
              Free shipping on orders over {formatPrice(FREE_SHIPPING_OVER)}
            </p>
            <p className="mt-4">Pay on delivery. Nothing to pay online.</p>
            <Link href="/shop" className={`${btn} mt-8 bg-cream text-cocoa hover:bg-sand`}>
              Start shopping
            </Link>
          </div>
        </div>

        <Link
          href="/shop?max=20&sort=price-asc"
          className="reveal group relative block overflow-hidden rounded-4xl bg-blush p-8 text-cocoa-deep sm:p-10"
        >
          <div aria-hidden="true" className={`${circle} -right-10 -top-10 h-44 w-44 bg-cream/40`} />
          <p className="relative text-xs uppercase tracking-[0.25em]">Little luxuries</p>
          <p className="relative mt-3 font-display text-4xl">Under {formatPrice(2000)}</p>
          <p className="relative mt-2 text-sm">Easy favourites that won&apos;t stretch your budget.</p>
          <span className="relative mt-6 inline-flex items-center gap-2 font-medium">
            Shop now
            <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
          </span>
        </Link>

        <Link
          href="/shop?category=makeup&max=30&sort=price-asc"
          className="reveal group relative block overflow-hidden rounded-4xl bg-sand p-8 sm:p-10"
        >
          <div aria-hidden="true" className={`${circle} -right-10 -top-10 h-44 w-44 bg-blush/60`} />
          <p className="relative text-xs uppercase tracking-[0.25em]">Makeup edit</p>
          <p className="relative mt-3 font-display text-4xl">Makeup under {formatPrice(3000)}</p>
          <p className="relative mt-2 text-sm">Lips, cheeks and eyes for less.</p>
          <span className="relative mt-6 inline-flex items-center gap-2 font-medium">
            Shop now
            <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
          </span>
        </Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate flex min-h-136 items-center overflow-hidden text-cream md:min-h-160">
        <Image
          src="/hero.jpg"
          alt="Makeup brushes, an eyeshadow palette and a red lipstick on pink satin"
          fill
          preload
          sizes="100vw"
          className="-z-10 object-cover object-[40%_50%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-cocoa-deep/85 via-cocoa-deep/50 to-cocoa-deep/10" />

        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-8">
          <p className="text-xs uppercase tracking-[0.25em] motion-safe:animate-rise">New season edit</p>
          <h1 className="mt-4 max-w-xl font-display text-5xl leading-[1.02] motion-safe:animate-rise [animation-delay:120ms] md:text-7xl">
            Skin first.
            <br />
            <span className="italic">Color second.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg motion-safe:animate-rise [animation-delay:240ms]">
            Gentle skincare and easy-wear makeup, chosen for real routines.
          </p>
          <div className="mt-8 flex flex-wrap gap-4 motion-safe:animate-rise [animation-delay:360ms]">
            <Link href="/shop" className={`${btn} group bg-cream text-cocoa hover:bg-sand`}>
              Shop Now
              <span aria-hidden="true" className="ml-2 transition group-hover:translate-x-1">→</span>
            </Link>
            <Link href="/shop?category=skincare" className={`${btn} border-2 border-cream hover:bg-cream hover:text-cocoa`}>
              Skincare
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="categories-title" className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
        <h2 id="categories-title" className="reveal mb-8 font-display text-4xl md:text-5xl">
          Shop by category
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <div key={c.label} className="reveal">
              <Link
                href={c.href}
                className="group relative block aspect-16/10 overflow-hidden rounded-2xl sm:aspect-4/5"
              >
                {c.image ? (
                  <>
                    <Image
                      src={c.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className={`object-cover ${c.pos} transition duration-700 ease-out group-hover:scale-105`}
                    />
                    <div aria-hidden="true" className={grade} />
                  </>
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-br from-blush via-sand to-cream transition duration-700 ease-out group-hover:scale-105"
                  >
                    <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-cream/60" />
                    <div className="absolute bottom-10 left-6 h-20 w-20 rounded-full bg-cocoa/15" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-cocoa-deep/75 via-cocoa-deep/10 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-cream">
                  <span className="font-display text-3xl">{c.label}</span>
                  <span aria-hidden="true" className="text-xl transition duration-300 group-hover:translate-x-1">→</span>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className="reveal mt-10">
          <h3 className="mb-3 text-sm font-semibold">Shop skincare by skin type</h3>
          <div className="flex flex-wrap gap-3">
            {skinTypes.map((s) => (
              <Link
                key={s}
                href={`/shop?category=skincare&skin=${s}`}
                className="inline-flex min-h-11 items-center rounded-full border border-cocoa/30 px-6 text-sm capitalize transition duration-200 hover:-translate-y-0.5 hover:bg-cocoa hover:text-cream"
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best sellers */}
      <section aria-label="Best sellers" className="mx-auto max-w-6xl px-4 pt-24 sm:px-8">
        <SectionHeading title="Best Sellers" href="/shop" />
        <Suspense fallback={<ProductGridSkeleton />}>
          <BestSellers />
        </Suspense>
      </section>

      {/* New arrivals */}
      <section aria-label="New arrivals" className="mx-auto max-w-6xl px-4 pt-24 sm:px-8">
        <SectionHeading title="New Arrivals" href="/shop?sort=newest" />
        <Suspense fallback={<ProductGridSkeleton />}>
          <NewArrivals />
        </Suspense>
      </section>

      <Offers />

      <Suspense fallback={null}>
        <Brands />
      </Suspense>

      {/* Routine */}
      <section className="mt-28 bg-cocoa text-cream">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-8 md:grid-cols-2">
          <div className="reveal">
            <h2 className="font-display text-4xl md:text-5xl">Build your routine</h2>
            <p className="mt-4 max-w-sm">
              Three simple steps, morning and night. Start with the basics and add what your skin needs.
            </p>
            <Link href="/shop?category=skincare" className={`${btn} mt-8 bg-cream text-cocoa hover:bg-sand`}>
              Shop skincare
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {[
              { title: "Morning", steps: ["Cleanse", "Serum", "SPF"] },
              { title: "Night", steps: ["Cleanse", "Serum", "Moisturizer"] },
            ].map((r) => (
              <div key={r.title} className="reveal rounded-3xl p-8 ring-1 ring-cream/25">
                <div className="font-display text-2xl">{r.title}</div>
                <ol className="mt-4 space-y-3">
                  {r.steps.map((s, i) => (
                    <li key={s} className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream/15 text-xs">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
