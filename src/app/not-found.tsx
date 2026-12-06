import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-8 py-24 text-center">
      <p className="text-sm uppercase tracking-widest">404</p>
      <h1 className="mt-2 font-display text-5xl">Page not found</h1>
      <p className="mt-4">We couldn&apos;t find what you were looking for.</p>
      <Link href="/shop" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-cocoa px-8 text-cream hover:bg-cocoa-deep">
        Back to shop
      </Link>
    </div>
  );
}