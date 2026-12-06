import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { updateOrderStatus } from "@/app/actions/admin";
import { formatPrice } from "@/lib/format";
import AdminShell from "@/components/AdminShell";

const STATUSES = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

async function OrdersContent() {
  await requireAdmin();

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { product: { select: { name: true } } } },
    },
  });

  if (orders.length === 0) return <p>No orders yet.</p>;

  return (
    <ul className="space-y-6">
      {orders.map((o) => (
        <li key={o.id} className="rounded-3xl border border-sand p-6">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <div className="font-semibold">#{o.id.slice(-8).toUpperCase()}</div>
              <div className="text-sm">
                {o.user.name ?? o.user.email} · {o.createdAt.toLocaleDateString("en-US")}
              </div>
            </div>
            <div className="text-lg font-semibold">{formatPrice(o.total)}</div>
          </div>

          <ul className="mt-4 space-y-1 text-sm">
            {o.items.map((i) => (
              <li key={i.id}>
                {i.quantity} × {i.product.name}
                {i.shade && ` (${i.shade})`}
              </li>
            ))}
          </ul>

          <div className="mt-4 text-sm">
            {o.address} · {o.phone}
          </div>

          <form action={updateOrderStatus} className="mt-4 flex items-center gap-3">
            <input type="hidden" name="id" value={o.id} />
            <label htmlFor={`status-${o.id}`} className="sr-only">Order status</label>
            <select
              id={`status-${o.id}`}
              name="status"
              defaultValue={o.status}
              disabled={o.status === "CANCELLED"}
              className="min-h-11 rounded-lg border border-cocoa/30 bg-cream px-3 text-sm capitalize"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.toLowerCase()}</option>
              ))}
            </select>
            {o.status !== "CANCELLED" && (
              <button className="min-h-11 rounded-full bg-cocoa px-6 text-sm text-cream hover:bg-cocoa-deep">
                Update
              </button>
            )}
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminShell title="Orders">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
        <OrdersContent />
      </Suspense>
    </AdminShell>
  );
}