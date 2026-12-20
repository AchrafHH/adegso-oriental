import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useDbStore } from "@/stores/dbStore";
import type { CartItem, Product } from "@/types/catalog";

type CartState = {
  items: CartItem[];
  addItem: (productId: string, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
};

function findProduct(productId: string) {
  return useDbStore.getState().products.find((item) => item.id === productId);
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (productId, quantity = 1) => {
        const product = findProduct(productId);
        if (!product || product.stock <= 0 || product.status !== "published") return;

        const existing = get().items.find((item) => item.productId === productId);
        const nextQuantity = Math.min(product.stock, (existing?.quantity ?? 0) + quantity);

        set({
          items: existing
            ? get().items.map((item) =>
                item.productId === productId ? { ...item, quantity: nextQuantity } : item,
              )
            : [...get().items, { productId, quantity: nextQuantity }],
        });
      },
      removeItem: (productId) => {
        set({ items: get().items.filter((item) => item.productId !== productId) });
      },
      setQuantity: (productId, quantity) => {
        const product = findProduct(productId);
        if (!product) return;
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.productId === productId ? { ...item, quantity: Math.min(quantity, product.stock) } : item,
          ),
        });
      },
      clear: () => set({ items: [] }),
    }),
    { name: "adegso-oriental-cart" },
  ),
);

export function getCartCount(items: CartItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getCartLines(items: CartItem[], products: Product[]) {
  return items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) return [];
    const lineTotal = product.price * item.quantity;
    const compareTotal = (product.compareAtPrice ?? product.price) * item.quantity;
    return [
      {
        product,
        quantity: item.quantity,
        lineTotal,
        discount: Math.max(0, compareTotal - lineTotal),
      },
    ];
  });
}
