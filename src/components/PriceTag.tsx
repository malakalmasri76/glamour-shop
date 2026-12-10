import { formatPrice } from "@/lib/format";
import { discountPercent } from "@/lib/product-types";

type Props = { price: number; compareAtPrice?: number | null; size?: "md" | "lg" };

export default function PriceTag({ price, compareAtPrice, size = "md" }: Props) {
  const onSale = discountPercent({ price, compareAtPrice }) !== null;

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={`font-semibold ${size === "lg" ? "text-3xl" : ""}`}>{formatPrice(price)}</span>
      {onSale && compareAtPrice && (
        <s className={`opacity-60 ${size === "lg" ? "text-lg" : "text-sm"}`}>
          <span className="sr-only">Was </span>
          {formatPrice(compareAtPrice)}
        </s>
      )}
    </span>
  );
}