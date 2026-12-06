"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";

export default function CartOwner({ userId }: { userId: string | null }) {
  const syncOwner = useCart((s) => s.syncOwner);

  useEffect(() => {
    syncOwner(userId);
  }, [userId, syncOwner]);

  return null;
}