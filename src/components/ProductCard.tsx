/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import WishlistButton from "@/components/WishlistButton";

type Props = {
  id: string;
  slug: string;
  name: string;
  type: string;
  price: number;
  images: string[];
  saved?: boolean;
};

export default function ProductCard({ id, slug, name, type, price, images, saved = false }: Props) {
  return (
    <div className="reveal relative">
      <Link href={`/shop/${slug}`} className="group block">
        <div className="relative mb-4 aspect-4/5 overflow-hidden rounded-2xl bg-blush/40">

          {images[0] && (
            <img
              src={images[0]}
              alt={name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
            />
          )}
          {images[1] && (
            <img
              src={images[1]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100"
            />
          )}
          <span className="absolute inset-x-3 bottom-3 translate-y-3 rounded-full bg-cream/90 py-2 text-center text-xs font-semibold opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            View product
          </span>
        </div>
        <div className="text-xs uppercase tracking-widest">{type}</div>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <span className="text-sm">{name}</span>
          <span className="font-semibold">{formatPrice(price)}</span>
        </div>
      </Link>

      <WishlistButton
        key={`${id}-${saved}`}
        productId={id}
        initialSaved={saved}
        className="absolute right-3 top-3"
      />
    </div>
  );
}