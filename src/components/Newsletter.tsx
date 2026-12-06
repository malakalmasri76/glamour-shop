"use client";

import { useActionState } from "react";
import { subscribe } from "@/app/actions/newsletter";

export default function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, undefined);

  return (
    <section aria-labelledby="newsletter-title" className="mx-auto max-w-6xl px-4 pt-24 sm:px-8">
      <div className="reveal rounded-4xl bg-sand px-6 py-14 text-center sm:px-12 md:py-16">
        <p className="text-xs uppercase tracking-[0.25em]">Newsletter</p>
        <h2 id="newsletter-title" className="mt-3 font-display text-4xl md:text-5xl">
          Stay in the glow
        </h2>
        <p className="mx-auto mt-4 max-w-md">
          New arrivals, routine tips and offers, straight to your inbox. No spam, unsubscribe any time.
        </p>

        {state?.ok ? (
          <p role="status" className="mx-auto mt-8 max-w-md rounded-2xl bg-cream p-4 font-semibold">
            Thank you for subscribing!
          </p>
        ) : (
          <form action={action} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Your email address"
              className="min-h-12 w-full flex-1 rounded-full border border-cocoa/30 bg-cream px-5"
            />
            <button
              disabled={pending}
              className="min-h-12 rounded-full bg-cocoa px-8 font-medium text-cream transition duration-200 hover:bg-cocoa-deep active:scale-95 disabled:opacity-60"
            >
              {pending ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
        )}

        {state?.error && (
          <p role="alert" className="mt-4 text-sm font-semibold text-red-800">
            {state.error}
          </p>
        )}
      </div>
    </section>
  );
}
