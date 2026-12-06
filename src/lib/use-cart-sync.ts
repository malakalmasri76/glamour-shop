"use client";

import { useEffect, useState } from "react";
import { getCartProducts } from "@/app/actions/cart";
import { useCart } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * The cart stores prices in the browser, so they can go stale.
 * This compares them with the database once the cart is visible, fixes them,
 * drops products that no longer exist, and returns a message to show the customer.
 */
export function useCartSync(): string | undefined {
  const hydrated = useHydrated();
  const key = useCart((s) => [...new Set(s.items.map((i) => i.productId))].sort().join(","));
  const updatePrices = useCart((s) => s.updatePrices);
  const remove = useCart((s) => s.remove);
  const [notice, setNotice] = useState<string>();

  useEffect(() => {
    if (!hydrated || !key) return;
    let cancelled = false;

    getCartProducts(key.split(","))
      .then((rows) => {
        if (cancelled) return;

        const byId = new Map(rows.map((r) => [r.id, r.price]));
        const prices: Record<string, number> = {};
        const changed: string[] = [];
        const gone: string[] = [];

        for (const i of useCart.getState().items) {
          const price = byId.get(i.productId);
          if (price === undefined) {
            gone.push(i.name);
            remove(i.productId, i.shade);
          } else if (price !== i.price) {
            prices[i.productId] = price;
            if (!changed.includes(i.name)) changed.push(i.name);
          }
        }

        if (Object.keys(prices).length > 0) updatePrices(prices);

        const parts: string[] = [];
        if (changed.length > 0) parts.push(`The price changed for: ${changed.join(", ")}.`);
        if (gone.length > 0) parts.push(`No longer available and removed from your cart: ${gone.join(", ")}.`);
        if (parts.length > 0) setNotice(parts.join(" "));
      })
      .catch(() => {
        // Not critical: the server still uses the real prices when the order is placed.
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, key, updatePrices, remove]);

  return notice;
}
