// prisma/clean-names.ts
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const ENTITIES: Record<string, string> = {
  "&trade;": "™",
  "&reg;": "®",
  "&amp;": "&",
  "&nbsp;": " ",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&lt;": "<",
  "&gt;": ">",
};

const decode = (s: string) =>
  s
    .replace(/&(trade|reg|amp|nbsp|quot|apos|lt|gt|#39);/g, (m) => ENTITIES[m] ?? m)
    .replace(/\s+/g, " ")
    .trim();

async function main() {
  const products = await prisma.product.findMany({
    where: { OR: [{ name: { contains: "&" } }, { description: { contains: "&" } }] },
    select: { id: true, name: true, description: true },
  });

  let changed = 0;
  for (const p of products) {
    const name = decode(p.name);
    const description = decode(p.description);
    if (name !== p.name || description !== p.description) {
      await prisma.product.update({ where: { id: p.id }, data: { name, description } });
      changed++;
    }
  }
  console.log(`Cleaned ${changed} of ${products.length} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());