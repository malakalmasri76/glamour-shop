/* eslint-disable @next/next/no-img-element */
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import AddToCart from "@/components/AddToCart";
import ProductCard from "@/components/ProductCard";
import { formatPrice } from "@/lib/format";
import { getWishlistIds } from "@/lib/wishlist";
import WishlistButton from "@/components/WishlistButton";

type Shade = { name: string; hex: string };
type Params = Promise<{ slug: string }>;

async function ProductDetails({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) notFound();

  const shades = (product.shades as unknown as Shade[] | null) ?? [];
  const related = await prisma.product.findMany({
    where: { category: product.category, NOT: { id: product.id } },
    take: 4,
  });
  const saved = await getWishlistIds();
  const categorySlug = product.category.toLowerCase();

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm">
        <Link href="/shop" className="underline">
          Shop
        </Link>
        {" / "}
        <Link
          href={`/shop?category=${categorySlug}`}
          className="underline capitalize"
        >
          {categorySlug}
        </Link>
        {" / "}
        <span>{product.name}</span>
      </nav>

      <div className="flex flex-col gap-16 md:flex-row">
        <div className="flex-1 motion-safe:animate-rise">
          <div className="aspect-4/5 overflow-hidden rounded-3xl bg-blush/40">
            {product.images[0] && (
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>

        <div className="flex-1 motion-safe:animate-rise [animation-delay:150ms]">
          <div className="text-xs uppercase tracking-widest">
            {product.type}
          </div>
          <h1 className="mt-2 font-display text-5xl">{product.name}</h1>
          <div className="mt-4 text-3xl font-semibold">
            {formatPrice(product.price)}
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

          <dl className="mt-10 divide-y divide-sand border-y border-sand text-sm">
            {product.skinTypes.length > 0 && (
              <div className="flex justify-between py-4">
                <dt className="font-semibold">Best for</dt>
                <dd className="capitalize">{product.skinTypes.join(", ")}</dd>
              </div>
            )}
            <div className="flex justify-between py-4">
              <dt className="font-semibold">Availability</dt>
              <dd>{product.stock > 0 ? "In stock" : "Out of stock"}</dd>
            </div>
            <div className="flex justify-between py-4">
              <dt className="font-semibold">Shipping</dt>
              <dd>Pay on delivery</dd>
            </div>
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 font-display text-3xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                saved={saved.has(p.id)}
                slug={p.slug}
                name={p.name}
                type={p.type}
                price={p.price}
                images={p.images}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <div className="flex flex-col gap-16 md:flex-row">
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
