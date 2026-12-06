"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";

export default function CartLink() {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const hydrated = useHydrated();
  const value = hydrated ? count : 0;

  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${value} ${value === 1 ? "item" : "items"}`}
      className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95"
    >
      <ShoppingCart size={18} aria-hidden="true" className="transition duration-300 group-hover:-rotate-6" />
      {value > 0 && (
        <span
          key={value}
          className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blush px-1 text-[11px] font-bold text-cocoa-deep ring-2 ring-cream motion-safe:animate-pop"
        >
          {value}
        </span>
      )}
    </Link>
  );
}