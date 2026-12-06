import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { formatPrice } from "@/lib/format";

type Params = Promise<{ id: string }>;

async function OrderContent({ params }: { params: Params }) {
  await connection();
  const { id } = await params;

  const session = await auth();
  if (!session?.user) redirect(`/login?next=/orders/${id}`);

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });

  // the order must belong to its owner (or an admin)
  if (!order || (order.userId !== session.user.id && session.user.role !== "ADMIN")) notFound();

  const subtotal = order.items.reduce((n, i) => n + i.price * i.quantity, 0);
  const shipping = order.total - subtotal;

  return (
    <div className="mx-auto max-w-3xl px-8 py-16">
      <p className="text-sm uppercase tracking-widest">Order #{order.id.slice(-8).toUpperCase()}</p>
      <h1 className="mt-2 font-display text-5xl">Thank you for your order</h1>
      <p className="mt-3">
        Status: <span className="font-semibold capitalize">{order.status.toLowerCase()}</span> · Pay on delivery
      </p>

      <ul className="mt-10 divide-y divide-sand border-y border-sand">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-4">
            <div>
              <div className="font-semibold">{i.product.name}</div>
              <div className="text-sm">
                Qty {i.quantity}
                {i.shade && ` · Shade: ${i.shade}`}
              </div>
            </div>
            <div>{formatPrice(i.price * i.quantity)}</div>
          </li>
        ))}
      </ul>

      <div className="mt-6 space-y-1 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
        <div className="flex justify-between text-lg font-semibold"><span>Total</span><span>{formatPrice(order.total)}</span></div>
      </div>

      <div className="mt-10 rounded-2xl bg-sand p-6 text-sm">
        <div className="mb-1 font-semibold">Delivery to</div>
        <div>{order.address}</div>
        <div>{order.phone}</div>
      </div>

      <Link
        href="/shop"
        className="mt-10 inline-flex min-h-12 items-center rounded-full bg-cocoa px-8 text-cream hover:bg-cocoa-deep"
      >
        Continue shopping
      </Link>
    </div>
  );
}

export default function OrderPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse rounded-2xl bg-sand" />}>
      <OrderContent params={params} />
    </Suspense>
  );
}