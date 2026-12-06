import Link from "next/link";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
];

export default function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-8 py-12">
      <nav aria-label="Admin" className="mb-8 flex gap-6 border-b border-sand pb-4 text-sm">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="font-semibold hover:text-cocoa-deep">
            {l.label}
          </Link>
        ))}
      </nav>
      <h1 className="mb-8 font-display text-5xl">{title}</h1>
      {children}
    </div>
  );
}