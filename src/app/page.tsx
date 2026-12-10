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
  { href: "/shop?category=haircare", label: "Haircare", image: "/categories/hair_care.jpg", pos: "object-[50%_75%]" },
];

const skinTypes = [
  { id: "oily", d: "M12 3c3.5 4 6 6.8 6 10a6 6 0 0 1-12 0c0-3.2 2.5-6 6-10z" },
  {
    id: "dry",
    d: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  },
  { id: "combination", d: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18" },
  { id: "sensitive", d: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" },
];

function Icon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const sparkle = "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z";

// light colour layer that unifies the photos with the brand palette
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
              <li key={t} className="flex items-center gap-3">
                <Icon d={sparkle} />
                {t}
              </li>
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
        <ProductCard key={p.id} product={p} saved={saved.has(p.id)} />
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
      {/* Hero – full-bleed background image */}
      <section className="relative isolate flex min-h-136 items-center overflow-hidden md:min-h-168">
        <Image
          src="/hero.jpg"
          alt="Makeup brushes, an eyeshadow palette and a red lipstick on pink satin"
          fill
          preload
          sizes="100vw"
          className="-z-10 object-cover object-[40%_50%]"
        />
        <div aria-hidden="true" className={`${grade} -z-10`} />
        {/* darkening layer so the text stays readable over the photo */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-r from-cocoa-deep/80 via-cocoa-deep/45 to-cocoa-deep/10"
        />

        <div className="mx-auto w-full max-w-6xl px-4 py-16 text-cream sm:px-8 md:py-24">
          <div className="max-w-xl">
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
              <Link href="/shop" className={`${btn} group bg-cream text-cocoa hover:bg-sand`}>
                Shop the collection
                <span aria-hidden="true" className="ml-2 transition group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/shop?category=skincare"
                className={`${btn} border-2 border-cream text-cream hover:bg-cream/15`}
              >
                Skincare
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Marquee />

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
        <h2 className="reveal mb-8 font-display text-4xl md:text-5xl">Shop by category</h2>
        <div className="grid gap-6 sm:grid-cols-4">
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
                key={s.id}
                href={`/shop?category=skincare&skin=${s.id}`}
                className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-cocoa/30 px-5 text-sm capitalize transition duration-200 hover:-translate-y-0.5 hover:bg-cocoa hover:text-cream"
              >
                <Icon d={s.d} className="h-4 w-4 transition duration-300 group-hover:scale-125" />
                {s.id}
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
      <section className="relative mt-28 overflow-hidden bg-cocoa text-cream">
        {/* soft glowing blobs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blush/20 blur-3xl motion-safe:animate-pulse"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-sand/15 blur-3xl motion-safe:animate-pulse [animation-delay:1.2s]"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-8 md:grid-cols-2">
          <div className="reveal">
            <p className="text-xs uppercase tracking-[0.25em] opacity-80">Your daily ritual</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">
              Build your <span className="italic">routine</span>
            </h2>
            <p className="mt-4 max-w-sm">
              Three simple steps, morning and night. Start with the basics and add what your skin needs.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              {["3 steps", "2 minutes", "Any skin type"].map((t) => (
                <span key={t} className="rounded-full bg-cream/15 px-4 py-2">
                  {t}
                </span>
              ))}
            </div>
            <Link href="/shop?category=skincare" className={`${btn} group mt-8 bg-cream text-cocoa hover:bg-sand`}>
              Shop skincare
              <span aria-hidden="true" className="ml-2 transition group-hover:translate-x-1">→</span>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {[
              {
                title: "Morning",
                icon: (
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </svg>
                ),
                spin: "group-hover:rotate-90",
                steps: [
                  { name: "Cleanse", note: "Wake your skin up" },
                  { name: "Serum", note: "Target what you need" },
                  { name: "SPF", note: "Protect all day" },
                ],
              },
              {
                title: "Night",
                icon: (
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                  </svg>
                ),
                spin: "group-hover:-rotate-12",
                steps: [
                  { name: "Cleanse", note: "Melt away the day" },
                  { name: "Serum", note: "Repair while you sleep" },
                  { name: "Moisturizer", note: "Lock in hydration" },
                ],
              },
            ].map((r) => (
              <div key={r.title} className="reveal">
                <div className="group h-full rounded-3xl bg-cream/5 p-6 ring-1 ring-cream/25 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-cream/10 hover:ring-cream/50">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full bg-cream/15 transition duration-500 ${r.spin}`}
                    >
                      {r.icon}
                    </span>
                    <span className="font-display text-2xl">{r.title}</span>
                  </div>
                  <ol className="relative mt-5 space-y-1 before:absolute before:bottom-8 before:left-[1.85rem] before:top-8 before:w-px before:bg-cream/25">
                    {r.steps.map((s, i) => (
                      <li
                        key={s.name}
                        className="group/step relative flex items-center gap-4 rounded-2xl p-3 transition duration-300 hover:translate-x-1 hover:bg-cream/10"
                      >
                        <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-sm font-semibold text-cocoa transition duration-300 group-hover/step:scale-110">
                          {i + 1}
                        </span>
                        <div>
                          <div className="font-medium">{s.name}</div>
                          <div className="text-xs opacity-70">{s.note}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Info strip */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-4 pt-20 sm:grid-cols-3 sm:px-8">
        {[
          {
            t: "Free shipping",
            d: `On orders over ${formatPrice(FREE_SHIPPING_OVER)}`,
            href: "/shop",
            anim: "group-hover:translate-x-1 group-hover:-rotate-6",
            icon: (
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
                <circle cx="7.5" cy="18" r="1.8" />
                <circle cx="17.5" cy="18" r="1.8" />
              </svg>
            ),
          },
          {
            t: "Pay on delivery",
            d: "No online payment needed",
            href: "/shop",
            anim: "group-hover:scale-110 group-hover:rotate-6",
            icon: (
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="6" width="18" height="12" rx="2" />
                <circle cx="12" cy="12" r="2.5" />
                <path d="M6 9v.01M18 15v.01" />
              </svg>
            ),
          },
          {
            t: "Find your fit",
            d: "Filter by skin type and shade",
            href: "/shop?category=skincare",
            anim: "group-hover:scale-110 group-hover:-rotate-12",
            icon: (
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3c3.5 4 6 6.8 6 10a6 6 0 0 1-12 0c0-3.2 2.5-6 6-10z" />
                <path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5" />
              </svg>
            ),
          },
        ].map((i) => (
          <div key={i.t} className="reveal">
            <Link
              href={i.href}
              className="group flex h-full items-center gap-5 rounded-3xl bg-sand/50 p-6 ring-1 ring-cocoa/10 transition duration-300 hover:-translate-y-1 hover:bg-sand hover:shadow-lg hover:ring-cocoa/30"
            >
              <span
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cocoa text-cream transition duration-500 ${i.anim}`}
              >
                {i.icon}
              </span>
              <span className="flex-1">
                <span className="block font-display text-2xl">{i.t}</span>
                <span className="mt-1 block text-sm">{i.d}</span>
              </span>
              <span aria-hidden="true" className="text-xl opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                →
              </span>
            </Link>
          </div>
        ))}
      </section>
    </>
  );
}