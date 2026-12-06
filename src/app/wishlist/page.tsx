import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import ProductCard from "@/components/ProductCard";

export const metadata: Metadata = { title: "Wishlist" };

async function WishlistContent() {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login?next=/wishlist");

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { product: true },
  });

  if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-sand p-12 text-center">
        <Heart size={32} aria-hidden="true" className="mx-auto mb-4" />
        <p className="font-display text-3xl">Your wishlist is empty</p>
        <p className="mt-2">Tap the heart on any product to save it here.</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-cocoa px-8 text-cream hover:bg-cocoa-deep"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-8 text-sm">{items.length} saved {items.length === 1 ? "item" : "items"}</p>
      <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
        {items.map(({ product: p }) => (
          <ProductCard
            key={p.id}
            id={p.id}
            saved
            slug={p.slug}
            name={p.name}
            type={p.type}
            price={p.price}
            images={p.images}
          />
        ))}
      </div>
    </>
  );
}

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <h1 className="mb-8 font-display text-5xl motion-safe:animate-rise">Your wishlist</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
        <WishlistContent />
      </Suspense>
    </div>
  );
}