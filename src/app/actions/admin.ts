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
    // الطلب الملغي نهائي، وما منعمل شي لو الحالة ما تغيرت
    if (!order || order.status === "CANCELLED" || order.status === status.data) return;

    // إلغاء الطلب بيرجّع المخزون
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