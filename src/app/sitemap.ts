import type { MetadataRoute } from "next";
import { connection } from "next/server";
import prisma from "@/lib/prisma";

const BASE_URL = "https://glamour-shop-ten.vercel.app";

const staticPaths = [
  "",
  "/shop",
  "/shop?category=skincare",
  "/shop?category=makeup",
  "/shop?category=tools",
  "/policies/shipping",
  "/policies/returns",
  "/policies/privacy",
  "/policies/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const products = await prisma.product.findMany({
    select: { slug: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  return [
    ...staticPaths.map((path) => ({ url: `${BASE_URL}${path}` })),
    ...products.map((p) => ({ url: `${BASE_URL}/shop/${p.slug}`, lastModified: p.createdAt })),
  ];
}
