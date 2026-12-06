/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { getShades, type CardProduct } from "@/lib/product-types";
import ProductModal from "@/components/ProductModal";
import WishlistButton from "@/components/WishlistButton";

export default function ProductCard({
  product,
  saved = false,
}: {
  product: CardProduct;
  saved?: boolean;
}) {
  const add = useCart((s) => s.add);
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(false);

  const { id, slug, name, type, price, images, stock } = product;
  const hasShades = getShades(product).length > 0;
  const soldOut = stock <= 0;

  function openModal(e: React.MouseEvent<HTMLAnchorElement>) {
    // Ctrl/Cmd/Shift + click opens the full page as usual
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(true);
  }

  function handleAdd() {
    if (hasShades) {
      setOpen(true); // the shade must be chosen first
      return;
    }
    add({ productId: id, slug, name, price, image: images[0] });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="reveal relative">
      <Link
        href={`/shop/${slug}`}
        prefetch={false}
        onClick={openModal}
        className="group block"
      >
        <div className="relative mb-4 aspect-4/5 overflow-hidden rounded-2xl bg-blush/40">
          {!images[0] && (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-blush/60 via-sand to-cream font-display text-xl text-cocoa/60"
            >
              {type}
            </div>
          )}
          {images[0] && (
            <img
              src={images[0]}
              alt={name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
            />
          )}
          {images[1] && (
            <img
              src={images[1]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100"
            />
          )}
          <span className="absolute inset-x-3 bottom-3 translate-y-3 rounded-full bg-cream/90 py-2 text-center text-xs font-semibold opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            Quick view
          </span>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs uppercase tracking-widest">{type}</span>
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          aria-label={
            soldOut
              ? `${name} is sold out`
              : hasShades
                ? `Choose a shade for ${name}`
                : `Add ${name} to cart`
          }
          title={
            soldOut ? "Sold out" : hasShades ? "Choose a shade" : "Add to cart"
          }
          className="inline-flex h-9 w-14 items-center justify-center rounded-full border border-cocoa/40 transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-cocoa/40 disabled:hover:bg-transparent disabled:hover:text-inherit"
        >
          {added ? (
            <Check
              size={18}
              aria-hidden="true"
              className="motion-safe:animate-pop"
            />
          ) : (
            <ShoppingCart size={18} aria-hidden="true" />
          )}
        </button>
        <span className="sr-only" aria-live="polite">
          {added ? `${name} added to cart` : ""}
        </span>
      </div>

      <div className="mt-1 flex items-baseline justify-between gap-3">
        <Link
          href={`/shop/${slug}`}
          prefetch={false}
          onClick={openModal}
          className="text-sm hover:underline"
        >
          {name}
        </Link>
        <span className="font-semibold">{formatPrice(price)}</span>
      </div>

      <WishlistButton
        key={`${id}-${saved}`}
        productId={id}
        initialSaved={saved}
        className="absolute right-3 top-3"
      />

      {open && (
        <ProductModal product={product} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}
