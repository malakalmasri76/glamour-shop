import { Suspense } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { updateOrderStatus } from "@/app/actions/admin";
import { formatPrice } from "@/lib/format";
import AdminShell from "@/components/AdminShell";
import Pagination from "@/components/Pagination";

const STATUSES = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
const PAGE_SIZE = 10;

type SP = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function OrdersContent({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;

  const q = first(sp.q)?.trim();
  const status = STATUSES.find((s) => s.toLowerCase() === first(sp.status));
  const term = q?.replace(/^#/, "");

  // Search: order number (last 8 characters), customer name, email, phone or address
  const search =
    q && term
      ? {
          OR: [
            { id: { endsWith: term.toLowerCase() } },
            { phone: { contains: q } },
            { address: { contains: q, mode: "insensitive" as const } },
            { user: { name: { contains: q, mode: "insensitive" as const } } },
            { user: { email: { contains: q, mode: "insensitive" as const } } },
          ],
        }
      : {};
  const where = { ...search, ...(status ? { status } : {}) };

  const [grouped, total] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], where: search, _count: { _all: true } }),
    prisma.order.count({ where }),
  ]);
  const counts = new Map(grouped.map((g) => [g.status, g._count._all]));
  const all = grouped.reduce((n, g) => n + g._count._all, 0);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(first(sp.page)) || 1), totalPages);

  const orders = await prisma.order.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { product: { select: { name: true } } } },
    },
  });

  const href = (opts: { status?: string; page?: number }) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (opts.status) params.set("status", opts.status);
    if (opts.page && opts.page > 1) params.set("page", String(opts.page));
    const s = params.toString();
    return `/admin/orders${s ? `?${s}` : ""}`;
  };

  const tabs = [
    { key: "", label: "All", count: all },
    ...STATUSES.map((s) => ({ key: s.toLowerCase(), label: s[0] + s.slice(1).toLowerCase(), count: counts.get(s) ?? 0 })),
  ];
  const activeKey = status?.toLowerCase() ?? "";

  return (
    <>
      <form method="get" className="mb-6 flex flex-wrap items-center gap-3">
        {status && <input type="hidden" name="status" value={status.toLowerCase()} />}
        <div className="min-w-56 flex-1">
          <label htmlFor="q" className="sr-only">Search orders</label>
          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
            />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search by order #, customer, email or phone..."
              className="min-h-11 w-full rounded-full border border-cocoa/30 bg-cream pl-11 pr-4 text-sm"
            />
          </div>
        </div>
        <button className="min-h-11 rounded-full bg-cocoa px-6 text-sm text-cream transition duration-200 hover:bg-cocoa-deep active:scale-95">
          Search
        </button>
        {(q || status) && (
          <Link
            href="/admin/orders"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-cocoa/30 px-5 text-sm font-medium transition duration-200 hover:border-cocoa hover:bg-sand active:scale-95"
          >
            <X size={16} aria-hidden="true" />
            Clear
          </Link>
        )}
      </form>

      <nav aria-label="Order status" className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={href({ status: t.key })}
            aria-current={activeKey === t.key ? "page" : undefined}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition duration-200 active:scale-95 ${
              activeKey === t.key
                ? "bg-cocoa text-cream"
                : "border border-cocoa/30 hover:border-cocoa hover:bg-sand"
            }`}
          >
            {t.label}
            <span className={`text-xs ${activeKey === t.key ? "text-cream/80" : ""}`}>{t.count}</span>
          </Link>
        ))}
      </nav>

      <p className="mb-4 text-sm" aria-live="polite">
        {total} {total === 1 ? "order" : "orders"}
        {q ? <> matching &ldquo;{q}&rdquo;</> : null}
      </p>

      {orders.length === 0 ? (
        <div className="rounded-3xl bg-sand p-10 text-center">
          <p className="font-display text-2xl">No orders found</p>
          <p className="mt-2 text-sm">Try a different word or status.</p>
        </div>
      ) : (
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
      )}

      <Pagination page={page} totalPages={totalPages} href={(p) => href({ status: activeKey, page: p })} />
    </>
  );
}

export default function AdminOrdersPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <AdminShell title="Orders">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
        <OrdersContent searchParams={searchParams} />
      </Suspense>
    </AdminShell>
  );
}