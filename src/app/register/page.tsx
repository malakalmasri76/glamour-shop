import type { Metadata } from "next";
export const metadata: Metadata = { title: "Register" };
import AuthForm from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-8 py-16">
      <h1 className="mb-8 font-display text-4xl">Create your account</h1>
      <AuthForm mode="register" />
    </div>
  );
}