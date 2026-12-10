import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, RotateCcw, Truck, Wallet } from "lucide-react";
import prisma from "@/lib/prisma";
import AddToCart from "@/components/AddToCart";
import PriceTag from "@/components/PriceTag";
import ProductBadges from "@/components/ProductBadges";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import WishlistButton from "@/components/WishlistButton";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_OVER, SHIPPING_FLAT } from "@/lib/pricing";
import { discountPercent, getShades } from "@/lib/product-types";
import { getWishlistIds } from "@/lib/wishlist";

type Params = Promise<{ slug: string }>;

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="group border-b border-sand py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="transition duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="mt-3 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

async function ProductDetails({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) notFound();

  const shades = getShades(product);
  const categorySlug = product.category.toLowerCase();
  const off = discountPercent(product);
  const saving = product.compareAtPrice ? product.compareAtPrice - product.price : 0;
  const steps = (product.howToUse ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

  // منتجات مشابهة: نفس النوع أول، وبعدين نكمّل من نفس القسم
  const order = [{ featured: "desc" as const }, { id: "asc" as const }];
  const [sameType, saved] = await Promise.all([
    prisma.product.findMany({
      where: { category: product.category, type: product.type, NOT: { id: product.id } },
      orderBy: order,
      take: 4,
    }),
    getWishlistIds(),
  ]);
  let related = sameType;
  if (related.length < 4) {
    const more = await prisma.product.findMany({
      where: {
        category: product.category,
        NOT: { id: { in: [product.id, ...related.map((r) => r.id)] } },
      },
      orderBy: order,
      take: 4 - related.length,
    });
    related = [...related, ...more];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm">
        <Link href="/shop" className="underline">Shop</Link>
        {" / "}
        <Link href={`/shop?category=${categorySlug}`} className="underline capitalize">
          {categorySlug}
        </Link>
        {" / "}
        <span>{product.name}</span>
      </nav>

      <div className="flex flex-col gap-12 md:flex-row md:gap-16">
        <div className="flex-1 motion-safe:animate-rise">
          <ProductGallery images={product.images} name={product.name} type={product.type} />
        </div>

        <div className="flex-1 motion-safe:animate-rise [animation-delay:150ms]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold uppercase tracking-widest">
              {product.brand ?? product.type}
            </span>
            <ProductBadges product={product} />
          </div>

          <h1 className="mt-2 font-display text-4xl md:text-5xl">{product.name}</h1>

          <div className="mt-4">
            <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} size="lg" />
            {off && (
              <p className="mt-1 text-sm font-medium">
                You save {formatPrice(saving)} ({off}% off)
              </p>
            )}
          </div>

          <p className="mt-6 max-w-md">{product.description}</p>

          <div className="mt-8">
            <AddToCart
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.images[0],
              }}
              shades={shades}
              stock={product.stock}
            />
            <WishlistButton
              key={`${product.id}-${saved.has(product.id)}`}
              productId={product.id}
              initialSaved={saved.has(product.id)}
              variant="pill"
              className="mt-4"
            />
          </div>

          <div className="mt-10 border-t border-sand">
            {product.ingredients && (
              <Accordion title="Ingredients">
                <p>{product.ingredients}</p>
                <p className="mt-2 text-xs">Sample data for this demo store.</p>
              </Accordion>
            )}

            {steps.length > 0 && (
              <Accordion title="How to use" defaultOpen>
                {steps.length > 1 ? (
                  <ol className="list-decimal space-y-1 pl-5">
                    {steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                ) : (
                  <p>{steps[0]}</p>
                )}
              </Accordion>
            )}

            <Accordion title="Delivery & returns">
              <ul className="space-y-3">
                <li className="flex gap-3">
                  <Truck size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                  <span>
                    Delivery in 3 to 5 business days. Shipping is {formatPrice(SHIPPING_FLAT)}, free on
                    orders over {formatPrice(FREE_SHIPPING_OVER)}.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Wallet size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                  <span>Pay on delivery, no online payment needed.</span>
                </li>
                <li className="flex gap-3">
                  <RotateCcw size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                  <span>
                    14-day returns on unopened items.{" "}
                    <Link href="/policies/returns" className="underline underline-offset-4">
                      Read the returns policy
                    </Link>
                  </span>
                </li>
              </ul>
            </Accordion>

            <Accordion title="Product details">
              <dl className="divide-y divide-sand">
                {product.skinTypes.length > 0 && (
                  <div className="flex justify-between py-2">
                    <dt className="font-semibold">Best for</dt>
                    <dd className="capitalize">{product.skinTypes.join(", ")}</dd>
                  </div>
                )}
                <div className="flex justify-between py-2">
                  <dt className="font-semibold">Type</dt>
                  <dd>{product.type}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="font-semibold">Availability</dt>
                  <dd>{product.stock > 0 ? "In stock" : "Out of stock"}</dd>
                </div>
              </dl>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 font-display text-3xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} saved={saved.has(p.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
      <div className="flex flex-col gap-12 md:flex-row md:gap-16">
        <div className="aspect-4/5 flex-1 animate-pulse rounded-3xl bg-sand" />
        <div className="flex-1 space-y-4">
          <div className="h-5 w-24 animate-pulse rounded bg-sand" />
          <div className="h-12 w-3/4 animate-pulse rounded bg-sand" />
          <div className="h-8 w-24 animate-pulse rounded bg-sand" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}