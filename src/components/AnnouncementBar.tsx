import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_OVER } from "@/lib/pricing";

export default function AnnouncementBar() {
  return (
    <div className="bg-cocoa-deep text-cream">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-xs tracking-wide sm:px-8">
        <span>Free shipping on orders over {formatPrice(FREE_SHIPPING_OVER)}</span>
        <span aria-hidden="true" className="hidden text-cream/40 sm:inline">|</span>
        <span className="hidden sm:inline">Pay on delivery</span>
        <span aria-hidden="true" className="hidden text-cream/40 sm:inline">|</span>
        <Link href="/policies/shipping" className="underline underline-offset-4 hover:text-blush">
          Delivery details
        </Link>
      </p>
    </div>
  );
}
