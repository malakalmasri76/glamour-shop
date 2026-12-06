"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type NewsletterState = { ok?: boolean; error?: string } | undefined;

const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address");

export async function subscribe(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  if (!rateLimit(`newsletter:${await clientIp()}`, 5, 60 * 60 * 1000)) {
    return { error: "Too many attempts, please try again later" };
  }

  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // Already subscribed is treated as success, so we don't reveal who is on the list.
  await prisma.subscriber.upsert({
    where: { email: parsed.data },
    update: {},
    create: { email: parsed.data },
  });

  return { ok: true };
}
