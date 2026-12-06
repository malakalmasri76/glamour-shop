import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

async function isAdmin(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  return user?.role === "ADMIN";
}

// for pages: must be called inside <Suspense>
export async function requireAdmin() {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login?next=/admin");
  if (!(await isAdmin(session.user.id))) notFound();
  return session.user;
}

// for Server Actions
export async function assertAdmin() {
  const session = await auth();
  if (!session?.user || !(await isAdmin(session.user.id))) throw new Error("Forbidden");
}