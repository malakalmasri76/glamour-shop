import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Register" };

async function RegisterContent({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <AuthForm mode="register" next={next} />;
}

export default function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <div className="mx-auto max-w-md px-8 py-16">
      <h1 className="mb-8 font-display text-4xl">Create your account</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-sand" />}>
        <RegisterContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
