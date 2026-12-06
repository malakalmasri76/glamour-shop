import { Suspense } from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import AdminShell from "@/components/AdminShell";

async function DashboardContent() {
  await requireAdmin();

  const [orderCount, pendingCount, revenue, lowStock, recent] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: "CANCELLED" } } }),
    prisma.product.findMany({ where: { stock: { lte: 10 } }, orderBy: { stock: "asc" }, take: 5 }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  const stats = [
    { label: "Orders", value: String(orderCount) },
    { label: "Pending", value: String(pendingCount) },
    { label: "Revenue", value: formatPrice(revenue._sum.total ?? 0) },
  ];

  return (
    <div className="space-y-12">
      <div className="grid gap-6 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl bg-sand p-8">
            <div className="text-sm">{s.label}</div>
            <div className="mt-2 font-display text-4xl">{s.value}</div>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-2xl">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm underline">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-sand border-y border-sand">
            {recent.map((o) => (
              <li key={o.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <span>
                  #{o.id.slice(-8).toUpperCase()} · {o.user.name ?? o.user.email}
                </span>
                <span className="capitalize">{o.status.toLowerCase()}</span>
                <span className="font-semibold">{formatPrice(o.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl">Low stock</h2>
        {lowStock.length === 0 ? (
          <p className="text-sm">All products are well stocked.</p>
        ) : (
          <ul className="divide-y divide-sand border-y border-sand">
            {lowStock.map((p) => (
              <li key={p.id} className="flex justify-between py-3 text-sm">
                <span>{p.name}</span>
                <span className="font-semibold">{p.stock} left</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminShell title="Dashboard">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
        <DashboardContent />
      </Suspense>
    </AdminShell>
  );
}