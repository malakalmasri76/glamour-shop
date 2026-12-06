import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  shade?: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  ownerId: string | null;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  remove: (productId: string, shade?: string) => void;
  setQuantity: (productId: string, shade: string | undefined, quantity: number) => void;
  clear: () => void;
  updatePrices: (prices: Record<string, number>) => void;
  syncOwner: (userId: string | null) => void;
};

const same = (i: CartItem, productId: string, shade?: string) =>
  i.productId === productId && i.shade === shade;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      ownerId: null,
      add: (item, quantity = 1) =>
        set((s) => {
          const found = s.items.find((i) => same(i, item.productId, item.shade));
          if (found) {
            return {
              items: s.items.map((i) => (i === found ? { ...i, quantity: i.quantity + quantity } : i)),
            };
          }
          return { items: [...s.items, { ...item, quantity }] };
        }),
      remove: (productId, shade) =>
        set((s) => ({ items: s.items.filter((i) => !same(i, productId, shade)) })),
      setQuantity: (productId, shade, quantity) =>
        set((s) => ({
          items: s.items.map((i) =>
            same(i, productId, shade) ? { ...i, quantity: Math.max(1, quantity) } : i
          ),
        })),
      clear: () => set({ items: [] }),
      updatePrices: (prices) =>
        set((s) => ({
          items: s.items.map((i) => (prices[i.productId] !== undefined ? { ...i, price: prices[i.productId] } : i)),
        })),
      syncOwner: (userId) =>
        set((s) => {
          if (s.ownerId === userId) return s;
          if (s.ownerId === null) return { ownerId: userId }; // guest became a user: keep the cart
          return { ownerId: userId, items: [] }; // logout or a different account: empty the cart
        }),
    }),
    { name: "glamour-cart" }
  )
);