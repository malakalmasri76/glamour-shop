/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { useCartSync } from "@/lib/use-cart-sync";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_OVER, shippingFor } from "@/lib/pricing";
import { Trash2 } from "lucide-react";

export default function CartView() {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const notice = useCartSync();

  if (!hydrated) {
    return <div className="h-64 animate-pulse rounded-2xl bg-sand" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-sand p-12 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <p className="mt-2">Find something you&apos;ll love.</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-cocoa px-8 text-cream hover:bg-cocoa-deep"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  return (
    <>
      {notice && (
        <p
          role="status"
          className="mb-8 rounded-xl bg-sand p-4 text-sm font-medium"
        >
          {notice}
        </p>
      )}
      <div className="flex flex-col gap-12 lg:flex-row">
        <ul className="flex-2 divide-y divide-sand border-y border-sand">
          {items.map((i) => (
            <li
              key={`${i.productId}-${i.shade ?? ""}`}
              className="flex gap-6 py-6"
            >
              <Link
                href={`/shop/${i.slug}`}
                className="h-30 w-24 shrink-0 overflow-hidden rounded-xl bg-blush/40"
              >
                {i.image && (
                  <img
                    src={i.image}
                    alt={i.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </Link>

              <div className="flex-1">
                <Link
                  href={`/shop/${i.slug}`}
                  className="font-semibold hover:text-cocoa-deep"
                >
                  {i.name}
                </Link>
                {i.shade && <div className="text-sm">Shade: {i.shade}</div>}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-full border border-cocoa/30">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${i.name}`}
                      onClick={() =>
                        setQuantity(i.productId, i.shade, i.quantity - 1)
                      }
                      className="h-10 w-10 text-lg"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm">
                      {i.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${i.name}`}
                      onClick={() =>
                        setQuantity(
                          i.productId,
                          i.shade,
                          Math.min(10, i.quantity + 1),
                        )
                      }
                      className="h-10 w-10 text-lg"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => remove(i.productId, i.shade)}
                    aria-label={`Remove ${i.name} from cart`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-red-800/30 px-4 text-sm font-medium text-red-800 transition duration-200 hover:border-red-800 hover:bg-red-800 hover:text-white active:scale-95"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>

              <div className="font-semibold">
                {formatPrice(i.price * i.quantity)}
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit flex-1 rounded-3xl bg-sand p-8">
          <h2 className="mb-6 font-display text-2xl">Order summary</h2>
          <div className="flex justify-between py-1.5">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
          </div>
          {subtotal < FREE_SHIPPING_OVER && (
            <p className="mt-2 text-sm">
              Add {formatPrice(FREE_SHIPPING_OVER - subtotal)} more for free
              shipping.
            </p>
          )}
          <div className="mt-4 flex justify-between border-t border-cocoa/20 pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link
            href="/checkout"
            className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-cocoa text-cream hover:bg-cocoa-deep"
          >
            Checkout
          </Link>
        </aside>
      </div>
    </>
  );
}
