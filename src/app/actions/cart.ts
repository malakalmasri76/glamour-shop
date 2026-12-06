"use server";

import prisma from "@/lib/prisma";

export type CartProductInfo = { id: string; price: number };

// Public product data only (current price), so no login is required.
// The real prices are always re-read from the DB again when the order is placed.
export async function getCartProducts(ids: string[]): Promise<CartProductInfo[]> {
  const unique = [...new Set(ids.filter((id) => typeof id === "string"))].slice(0, 30);
  if (unique.length === 0) return [];

  return prisma.product.findMany({
    where: { id: { in: unique } },
    select: { id: true, price: true },
  });
}
