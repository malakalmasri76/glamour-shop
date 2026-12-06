"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { signIn, signOut } from "@/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type FormState = { error?: string; name?: string; email?: string } | undefined;

const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// prevents redirects to external URLs
const safePath = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/shop";
};

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");

  if (!rateLimit(`register:${await clientIp()}`, 5, 60 * 60 * 1000)) {
    return { error: "Too many attempts, please try again later", name, email };
  }

  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message, name, email };

  const data = parsed.data;
  const exists = await prisma.user.findUnique({ where: { email: data.email } });
  if (exists) return { error: "An account with this email already exists", name, email };

  await prisma.user.create({
    data: { name: data.name, email: data.email, password: await bcrypt.hash(data.password, 10) },
  });

  try {
    await signIn("credentials", { email: data.email, password: data.password, redirectTo: safePath(formData.get("next")) });
  } catch (e) {
    if (e instanceof AuthError) return { error: "Account created, please log in", name, email };
    throw e; // important: redirect() works by throwing
  }
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");

  if (!rateLimit(`login:${await clientIp()}:${email.trim().toLowerCase()}`, 8, 15 * 60 * 1000)) {
    return { error: "Too many attempts, please try again in a few minutes", email };
  }

  try {
    await signIn("credentials", {
      email,
      password: String(formData.get("password") ?? ""),
      redirectTo: safePath(formData.get("next")),
    });
  } catch (e) {
    if (e instanceof AuthError) {
      return {
        error: e.type === "CredentialsSignin" ? "Invalid email or password" : "Something went wrong, try again",
        email,
      };
    }
    throw e;
  }
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}