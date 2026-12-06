import { connection } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export async function getWishlistIds(): Promise<Set<string>> {
  await connection();
  const session = await auth();
  if (!session?.user) return new Set();

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    select: { productId: true },
  });
  return new Set(rows.map((r) => r.productId));
}