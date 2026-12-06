import type { Metadata } from "next";
export const metadata: Metadata = { title: "Cart" };
import CartView from "@/components/CartView";

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-12">
      <h1 className="mb-10 font-display text-5xl">Your cart</h1>
      <CartView />
    </div>
  );
}