import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = { page: number; totalPages: number; href: (page: number) => string };

// 1 … 4 5 6 … 12
function pageList(page: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const nums = [...new Set([1, total, page - 1, page, page + 1])]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

const base =
  "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-medium transition duration-200";
const link = `${base} border border-cocoa/30 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95`;
const off = `${base} border border-cocoa/15 opacity-40`;

export default function Pagination({ page, totalPages, href }: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} aria-label="Previous page" className={link}>
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>
      ) : (
        <span aria-hidden="true" className={off}>
          <ChevronLeft size={18} />
        </span>
      )}

      {pageList(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} aria-hidden="true" className="px-1">…</span>
        ) : p === page ? (
          <span key={p} aria-current="page" className={`${base} bg-cocoa text-cream`}>{p}</span>
        ) : (
          <Link key={p} href={href(p)} aria-label={`Page ${p}`} className={link}>{p}</Link>
        )
      )}

      {page < totalPages ? (
        <Link href={href(page + 1)} aria-label="Next page" className={link}>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      ) : (
        <span aria-hidden="true" className={off}>
          <ChevronRight size={18} />
        </span>
      )}
    </nav>
  );
}