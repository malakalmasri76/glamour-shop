"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/app/actions/wishlist";

type Props = {
  productId: string;
  initialSaved: boolean;
  variant?: "icon" | "pill";
  className?: string;
};

export default function WishlistButton({ productId, initialSaved, variant = "icon", className = "" }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState(initialSaved);
  const [, start] = useTransition();

  function toggle() {
    const next = !saved;
    setSaved(next); // optimistic update, rolled back on failure
    start(async () => {
      const res = await toggleWishlist(productId);
      if ("error" in res) {
        setSaved(!next);
        if (res.error === "login") router.push(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setSaved(res.saved);
      if (pathname === "/wishlist") router.refresh();
    });
  }

  const label = saved ? "Remove from wishlist" : "Add to wishlist";
  const icon = (
    <Heart
      key={String(saved)}
      size={18}
      aria-hidden="true"
      className={saved ? "fill-current text-[#A4545C] motion-safe:animate-pop" : ""}
    />
  );

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        className={`inline-flex min-h-12 items-center gap-2 rounded-full border border-cocoa/30 px-6 font-medium transition duration-200 hover:border-cocoa hover:bg-sand active:scale-95 ${className}`}
      >
        {icon}
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 shadow-sm backdrop-blur transition duration-200 hover:scale-110 active:scale-95 ${className}`}
    >
      {icon}
    </button>
  );
}