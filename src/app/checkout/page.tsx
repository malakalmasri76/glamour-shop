import type { Metadata } from "next";
export const metadata: Metadata = { title: "Checkout" };
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import CheckoutForm from "@/components/CheckoutForm";

async function CheckoutContent() {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login?next=/checkout");

  return <CheckoutForm defaultName={session.user.name ?? ""} />;
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-12">
      <h1 className="mb-10 font-display text-5xl">Checkout</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-sand" />}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}