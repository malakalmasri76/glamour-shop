import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_OVER } from "@/lib/pricing";
import { getWishlistIds } from "@/lib/wishlist";

const categories = [
  { href: "/shop?category=skincare", label: "Skincare", image: "/categories/skincare.jpg", pos: "object-[50%_75%]" },
  { href: "/shop?category=makeup", label: "Makeup", image: "/categories/makeup.jpg", pos: "object-center" },
  { href: "/shop?category=tools", label: "Tools & brushes", image: "/categories/beauty_tools.jpg", pos: "object-bottom" },
];

const skinTypes = ["oily", "dry", "combination", "sensitive"];

// طبقة ألوان خفيفة بتوحّد درجات الصور مع هوية البراند
const grade = "pointer-events-none absolute inset-0 bg-blush/25 mix-blend-multiply";

function Marquee() {
  const items = [
    `Free shipping over ${formatPrice(FREE_SHIPPING_OVER)}`,
    "Pay on delivery",
    "Skin first, color second",
    "Find your shade",
  ];
  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-sand bg-sand/50 py-3">
      <div className="flex w-max motion-safe:animate-marquee">
        {[0, 1].map((n) => (
          <ul key={n} className="flex shrink-0 gap-12 pr-12 text-xs uppercase tracking-[0.25em]">
            {items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

async function Bestsellers() {
  const [products, saved] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    getWishlistIds(),
  ]);

  if (products.length === 0) return <p className="text-sm">New products are coming soon.</p>;

  return (
    <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} id={p.id} saved={saved.has(p.id)} slug={p.slug} name={p.name} type={p.type} price={p.price} images={p.images} />
      ))}
    </div>
  );
}

function BestsellersSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="aspect-4/5 animate-pulse rounded-2xl bg-sand" />
      ))}
    </div>
  );
}

export default function HomePage() {
  const btn =
    "inline-flex min-h-12 items-center justify-center rounded-full px-8 font-medium transition duration-200 active:scale-[0.97]";

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-8 md:grid-cols-2 md:py-24">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] motion-safe:animate-rise">New season edit</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] motion-safe:animate-rise [animation-delay:120ms] md:text-7xl">
            Skin first.
            <br />
            <span className="italic">Color second.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg motion-safe:animate-rise [animation-delay:240ms]">
            Gentle skincare and easy-wear makeup, chosen for real routines.
          </p>
          <div className="mt-8 flex flex-wrap gap-4 motion-safe:animate-rise [animation-delay:360ms]">
            <Link href="/shop" className={`${btn} group bg-cocoa text-cream hover:bg-cocoa-deep`}>
              Shop the collection
              <span aria-hidden="true" className="ml-2 transition group-hover:translate-x-1">→</span>
            </Link>
            <Link href="/shop?category=skincare" className={`${btn} border-2 border-cocoa hover:bg-sand`}>
              Skincare
            </Link>
          </div>
        </div>

        <div className="relative aspect-5/4 overflow-hidden rounded-4xl motion-safe:animate-rise [animation-delay:200ms]">
          <Image
            src="/hero.jpg"
            alt="Makeup brushes, an eyeshadow palette and a red lipstick on pink satin"
            fill
            preload
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-[40%_50%]"
          />
          <div aria-hidden="true" className={grade} />
        </div>
      </section>

      <Marquee />

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
        <h2 className="reveal mb-8 font-display text-4xl md:text-5xl">Shop by category</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {categories.map((c) => (
            <div key={c.href} className="reveal">
              <Link
                href={c.href}
                className="group relative block aspect-16/10 overflow-hidden rounded-2xl sm:aspect-4/5"
              >
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className={`object-cover ${c.pos} transition duration-700 ease-out group-hover:scale-105`}
                />
                <div aria-hidden="true" className={grade} />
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

      {/* Bestsellers */}
      <section className="mx-auto max-w-6xl px-4 pt-24 sm:px-8">
        <div className="reveal mb-8 flex items-baseline justify-between">
          <h2 className="font-display text-4xl md:text-5xl">Bestsellers</h2>
          <Link href="/shop" className="text-sm underline underline-offset-4">View all</Link>
        </div>
        <Suspense fallback={<BestsellersSkeleton />}>
          <Bestsellers />
        </Suspense>
      </section>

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

      {/* Info strip */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pt-20 text-center sm:grid-cols-3 sm:px-8">
        {[
          { t: "Free shipping", d: `On orders over ${formatPrice(FREE_SHIPPING_OVER)}` },
          { t: "Pay on delivery", d: "No online payment needed" },
          { t: "Find your fit", d: "Filter by skin type and shade" },
        ].map((i) => (
          <div key={i.t} className="reveal">
            <div className="font-display text-2xl">{i.t}</div>
            <p className="mt-1 text-sm">{i.d}</p>
          </div>
        ))}
      </section>
    </>
  );
}