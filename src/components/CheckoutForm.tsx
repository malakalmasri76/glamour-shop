"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { placeOrder } from "@/app/actions/orders";
import { useCart } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { useCartSync } from "@/lib/use-cart-sync";
import { formatPrice } from "@/lib/format";
import { shippingFor } from "@/lib/pricing";

export default function CheckoutForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const notice = useCartSync();

  if (done) return <p role="status" className="text-lg">Order placed, redirecting...</p>;
  if (!hydrated) return <div className="h-64 animate-pulse rounded-2xl bg-sand" />;

  if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-sand p-12 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <Link href="/shop" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-cocoa px-8 text-cream hover:bg-cocoa-deep">
          Continue shopping
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const shipping = shippingFor(subtotal);
  const input = "min-h-11 w-full rounded-lg border border-cocoa/30 bg-cream px-3";
  const label = "mb-1 block text-sm font-semibold";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(undefined);

    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "");

    const res = await placeOrder({
      name: v("name"),
      phone: v("phone"),
      city: v("city"),
      address: v("address"),
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, shade: i.shade })),
    });

    if ("error" in res) {
      setError(res.error);
      setPending(false);
      return;
    }

    setDone(true);
    clear();
    router.push(`/orders/${res.orderId}`);
  }

  return (
    <>
      {notice && (
        <p role="status" className="mb-8 rounded-xl bg-sand p-4 text-sm font-medium">
          {notice}
        </p>
      )}
      <div className="flex flex-col gap-12 lg:flex-row">
        <form onSubmit={onSubmit} className="flex-2 space-y-5">
          <h2 className="font-display text-2xl">Delivery details</h2>
          <div>
            <label htmlFor="name" className={label}>Full name</label>
            <input id="name" name="name" autoComplete="name" defaultValue={defaultName} required className={input} />
          </div>
          <div>
            <label htmlFor="phone" className={label}>Phone</label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" required className={input} />
          </div>
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="flex-1">
              <label htmlFor="city" className={label}>City</label>
              <input id="city" name="city" autoComplete="address-level2" required className={input} />
            </div>
            <div className="flex-2">
              <label htmlFor="address" className={label}>Street address</label>
              <input id="address" name="address" autoComplete="street-address" required className={input} />
            </div>
          </div>

          <p className="rounded-xl bg-sand p-4 text-sm">Payment: cash on delivery.</p>

          {error && (
            <p role="alert" className="text-sm font-semibold text-red-800">{error}</p>
          )}

          <button
            disabled={pending}
            className="min-h-12 w-full rounded-full bg-cocoa text-cream hover:bg-cocoa-deep disabled:opacity-60 sm:w-auto sm:px-12"
          >
            {pending ? "Placing order..." : `Place order · ${formatPrice(subtotal + shipping)}`}
          </button>
        </form>

        <aside className="h-fit flex-1 rounded-3xl bg-sand p-8">
          <h2 className="mb-6 font-display text-2xl">Your order</h2>
          <ul className="space-y-3 text-sm">
            {items.map((i) => (
              <li key={`${i.productId}-${i.shade ?? ""}`} className="flex justify-between gap-4">
                <span>
                  {i.name} × {i.quantity}
                  {i.shade && <span className="block text-xs">Shade: {i.shade}</span>}
                </span>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-between border-t border-cocoa/20 pt-4 text-sm">
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
          </div>
          <div className="mt-2 flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal + shipping)}</span>
          </div>
        </aside>
      </div>
    </>
  );
}