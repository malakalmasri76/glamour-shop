"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-store";

type Shade = { name: string; hex: string };

type Props = {
  product: { id: string; slug: string; name: string; price: number; image?: string };
  shades: Shade[];
  stock: number;
};

export default function AddToCart({ product, shades, stock }: Props) {
  const add = useCart((s) => s.add);
  const [shade, setShade] = useState<string | undefined>(shades[0]?.name);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const maxQty = Math.min(stock, 10);
  const outOfStock = stock <= 0;

  function handleAdd() {
    add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
        shade,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div>
      {shades.length > 0 && (
        <div className="mb-6">
          <div className="mb-2 text-sm font-semibold">
            Shade: <span className="font-normal">{shade}</span>
          </div>
          <div className="flex gap-3">
            {shades.map((s) => (
              <button
                key={s.name}
                type="button"
                aria-label={s.name}
                aria-pressed={shade === s.name}
                onClick={() => setShade(s.name)}
                style={{ backgroundColor: s.hex }}
                className={`h-9 w-9 rounded-full border border-cocoa/20 ${
                  shade === s.name ? "ring-2 ring-cocoa ring-offset-2 ring-offset-cream" : ""
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-full border border-cocoa/30">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 text-xl">
            -
          </button>
          <span className="w-8 text-center" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} className="h-11 w-11 text-xl">
            +
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="min-h-12 flex-1 rounded-full bg-cocoa px-8 text-cream hover:bg-cocoa-deep disabled:opacity-50"
        >
          {outOfStock ? "Out of stock" : added ? "Added ✓" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}