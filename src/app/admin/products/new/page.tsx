import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import AdminShell from "@/components/AdminShell";
import ProductForm from "@/components/ProductForm";

async function NewProductContent() {
  await requireAdmin();
  return <ProductForm />;
}

export default function NewProductPage() {
  return (
    <AdminShell title="New product">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sand" />}>
        <NewProductContent />
      </Suspense>
    </AdminShell>
  );
}