"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { shippingFor } from "@/lib/pricing";
import { rateLimit } from "@/lib/rate-limit";

type Shade = { name: string; hex: string };
export type PlaceOrderResult = { error: string } | { orderId: string };

class StockError extends Error {}

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  phone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, "Enter a valid phone number"),
  city: z.string().trim().min(2, "Please enter your city"),
  address: z.string().trim().min(5, "Please enter your street address"),
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().min(1).max(10),
        shade: z.string().optional(),
      })
    )
    .min(1, "Your cart is empty")
    .max(30),
});

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "Please log in to place an order" };
  if (!rateLimit(`order:${userId}`, 10, 10 * 60 * 1000)) {
    return { error: "Too many orders in a short time, please try again later" };
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, phone, city, address, items } = parsed.data;

  // prices and stock come from the DB, not from the browser
  const products = await prisma.product.findMany({
    where: { id: { in: [...new Set(items.map((i) => i.productId))] } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines: { product: (typeof products)[number]; quantity: number; shade: string | null }[] = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) return { error: "A product in your cart is no longer available" };

    const shades = (product.shades as unknown as Shade[] | null) ?? [];
    const validShade =
      shades.length > 0 ? shades.some((s) => s.name === item.shade) : item.shade === undefined;
    if (!validShade) return { error: `Invalid shade for ${product.name}` };

    lines.push({ product, quantity: item.quantity, shade: item.shade ?? null });
  }

  const subtotal = lines.reduce((n, l) => n + l.product.price * l.quantity, 0);
  const total = subtotal + shippingFor(subtotal);

  try {
    const order = await prisma.$transaction(async (tx) => {
      for (const l of lines) {
        // atomic stock decrement: it doesn't apply if there isn't enough stock
        const res = await tx.product.updateMany({
          where: { id: l.product.id, stock: { gte: l.quantity } },
          data: { stock: { decrement: l.quantity } },
        });
        if (res.count === 0) throw new StockError(l.product.name);
      }

      return tx.order.create({
        data: {
          userId,
          total,
          phone,
          address: [name, address, city].join(", "),
          items: {
            create: lines.map((l) => ({
              productId: l.product.id,
              quantity: l.quantity,
              price: l.product.price,
              shade: l.shade,
            })),
          },
        },
      });
    });

    return { orderId: order.id };
  } catch (e) {
    if (e instanceof StockError) return { error: `Not enough stock for ${e.message}` };
    throw e;
  }
}