import type { Metadata } from "next";
export const metadata: Metadata = { title: "Login" };
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

async function LoginContent({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <AuthForm mode="login" next={next} />;
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <div className="mx-auto max-w-md px-8 py-16">
      <h1 className="mb-8 font-display text-4xl">Welcome back</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-sand" />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}