"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "@/app/actions/auth";

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const isLogin = mode === "login";
  const [state, action, pending] = useActionState(isLogin ? login : register, undefined);

  const input = "min-h-11 w-full rounded-lg border border-cocoa/30 bg-cream px-3";
  const label = "mb-1 block text-sm font-semibold";

  return (
    <form action={action} className="space-y-5">
      {!isLogin && (
        <div>
          <label htmlFor="name" className={label}>Name</label>
          <input id="name" name="name" autoComplete="name" required defaultValue={state?.name} className={input} />
        </div>
      )}
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.email} className={input} />
      </div>
      <div>
        <label htmlFor="password" className={label}>Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          minLength={8}
          required
          className={input}
        />
        {!isLogin && <p className="mt-1 text-xs">At least 8 characters</p>}
      </div>

      {next && <input type="hidden" name="next" value={next} />}

      {state?.error && (
        <p role="alert" className="text-sm font-semibold text-red-800">
          {state.error}
        </p>
      )}

      <button
        disabled={pending}
        className="min-h-12 w-full rounded-full bg-cocoa text-cream hover:bg-cocoa-deep disabled:opacity-60"
      >
        {pending ? "Please wait..." : isLogin ? "Log in" : "Create account"}
      </button>

      <p className="text-center text-sm">
        {isLogin ? (
          <>New here? <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="underline">Create an account</Link></>
        ) : (
          <>Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="underline">Log in</Link></>
        )}
      </p>
    </form>
  );
}