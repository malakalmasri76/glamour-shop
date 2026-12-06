import { connection } from "next/server";
import { auth } from "@/auth";
import CartOwner from "@/components/CartOwner";

export default async function CartSync() {
  await connection();
  const session = await auth();
  return <CartOwner userId={session?.user?.id ?? null} />;
}