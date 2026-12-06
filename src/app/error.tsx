"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-8 py-24 text-center">
      <h1 className="font-display text-5xl">Something went wrong</h1>
      <p className="mt-4">Please try again. If it keeps happening, come back in a few minutes.</p>
      <button
        onClick={reset}
        className="mt-8 min-h-12 rounded-full bg-cocoa px-8 text-cream hover:bg-cocoa-deep"
      >
        Try again
      </button>
    </div>
  );
}