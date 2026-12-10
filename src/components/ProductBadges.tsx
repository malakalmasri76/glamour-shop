import { badgesFor, type CardProduct } from "@/lib/product-types";

type Props = {
  product: Pick<CardProduct, "price" | "compareAtPrice" | "featured" | "isNew">;
  className?: string;
};

export default function ProductBadges({ product, className = "" }: Props) {
  const badges = badgesFor(product);
  if (badges.length === 0) return null;

  return (
    <div className={`pointer-events-none flex flex-wrap gap-1.5 ${className}`}>
      {badges.map((b) => (
        <span
          key={b.label}
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${b.className}`}
        >
          {b.label}
        </span>
      ))}
    </div>
  );
}