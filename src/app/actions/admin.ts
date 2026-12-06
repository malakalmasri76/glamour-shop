"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { assertAdmin } from "@/lib/admin";

const statusSchema = z.enum(["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"]);

export async function updateOrderStatus(formData: FormData) {
  await assertAdmin();

  const id = String(formData.get("id") ?? "");
  const status = statusSchema.safeParse(formData.get("status"));
  if (!id || !status.success) return;

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    // a cancelled order is final, and nothing happens if the status didn't change
    if (!order || order.status === "CANCELLED" || order.status === status.data) return;

    // cancelling an order puts the stock back
    if (status.data === "CANCELLED") {
      for (const i of order.items) {
        await tx.product.update({
          where: { id: i.productId },
          data: { stock: { increment: i.quantity } },
        });
      }
    }
    await tx.order.update({ where: { id }, data: { status: status.data } });
  });

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}