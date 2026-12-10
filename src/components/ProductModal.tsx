/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import AddToCart from "@/components/AddToCart";
import PriceTag from "@/components/PriceTag";
import ProductBadges from "@/components/ProductBadges";
import { getShades, type CardProduct } from "@/lib/product-types";

export default function ProductModal({
  product,
  onClose,
}: {
  product: CardProduct;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const shades = getShades(product);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`pm-title-${product.id}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[92dvh] w-[min(94vw,56rem)] overflow-y-auto rounded-3xl border-0 bg-cream p-0 text-cocoa shadow-2xl backdrop:bg-cocoa-deep/50 backdrop:backdrop-blur-sm motion-safe:animate-rise"
    >
      <div className="relative grid md:grid-cols-2">
        <button
          type="button"
          aria-label="Close"
          onClick={() => ref.current?.close()}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 shadow-sm backdrop-blur transition duration-200 hover:bg-sand active:scale-95 md:right-4 md:top-4"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="relative h-[26dvh] min-h-36 bg-sand md:h-auto md:min-h-136">
          {product.images[active] ? (
            <img
              src={product.images[active]}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-blush/60 via-sand to-cream font-display text-2xl text-cocoa/60"
            >
              {product.type}
            </div>
          )}

          <ProductBadges product={product} className="absolute left-3 top-3" />

          {product.images.length > 1 && (
            <div className="absolute inset-x-3 bottom-3 flex gap-2 md:inset-x-4 md:bottom-4">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Show image ${i + 1}`}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className={`h-10 w-9 overflow-hidden rounded-lg border-2 transition md:h-14 md:w-12 ${
                    i === active ? "border-cocoa" : "border-cream/70"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 md:p-10">
          <div className="text-xs font-semibold uppercase tracking-widest">
            {product.brand ?? product.type}
          </div>
          <h2
            id={`pm-title-${product.id}`}
            className="mt-1 line-clamp-2 font-display text-2xl md:mt-2 md:line-clamp-none md:text-4xl"
          >
            {product.name}
          </h2>
          <div className="mt-1 text-xl md:mt-3 md:text-2xl">
            <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} />
          </div>
          <p className="mt-2 line-clamp-2 text-sm md:mt-4 md:line-clamp-none md:text-base">
            {product.description}
          </p>

          <div className="mt-3 md:mt-6">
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
          </div>

          <dl className="mt-8 hidden divide-y divide-sand border-y border-sand text-sm md:block">
            {product.skinTypes.length > 0 && (
              <div className="flex justify-between py-3">
                <dt className="font-semibold">Best for</dt>
                <dd className="capitalize">{product.skinTypes.join(", ")}</dd>
              </div>
            )}
            <div className="flex justify-between py-3">
              <dt className="font-semibold">Availability</dt>
              <dd>{product.stock > 0 ? "In stock" : "Out of stock"}</dd>
            </div>
          </dl>

          <Link
            href={`/shop/${product.slug}`}
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-cocoa transition hover:text-cocoa/70 md:mt-6"
          >
            View full details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </dialog>
  );
}