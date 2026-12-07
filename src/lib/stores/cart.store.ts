"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  isSyncing: boolean;
  syncedUserId: string | null;

  setHasHydrated: (value: boolean) => void;
  setIsSyncing: (value: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  setItems: (items: CartItemDTO[]) => void;

  addItem: (item: Omit<CartItemDTO, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  resetLocalCartOnLogout: () => void;
}

function pushCartToDbIfLoggedIn(items: CartItemDTO[], syncedUserId: string | null) {
  if (!syncedUserId || typeof window === "undefined") return;
  fetch("/api/cart", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "replace",
      items: items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      })),
    }),
  }).catch(() => {
    // Non-blocking background sync; server remains authoritative on checkout
  });
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      isSyncing: false,
      syncedUserId: null,

      setHasHydrated: (value) => set({ hasHydrated: value }),
      setIsSyncing: (value) => set({ isSyncing: value }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),

      setItems: (items) => set({ items }),

      addItem: (incoming) => {
        const qtyToAdd = Math.max(1, incoming.quantity ?? 1);
        const maxStock = Math.max(0, incoming.stock);
        if (maxStock === 0) return;

        const current = get().items;
        const idx = current.findIndex(
          (i) =>
            i.productId === incoming.productId && i.variant === incoming.variant
        );

        let nextItems: CartItemDTO[];
        if (idx >= 0) {
          nextItems = current.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  price: incoming.price,
                  stock: maxStock,
                  image: incoming.image,
                  name: incoming.name,
                  quantity: Math.min(maxStock, item.quantity + qtyToAdd),
                }
              : item
          );
        } else {
          nextItems = [
            ...current,
            {
              productId: incoming.productId,
              name: incoming.name,
              price: incoming.price,
              image: incoming.image,
              variant: incoming.variant,
              stock: maxStock,
              quantity: Math.min(maxStock, qtyToAdd),
            },
          ];
        }

        set({ items: nextItems });
        pushCartToDbIfLoggedIn(nextItems, get().syncedUserId);
      },

      removeItem: (productId, variant) => {
        const nextItems = get().items.filter(
          (i) => !(i.productId === productId && i.variant === variant)
        );
        set({ items: nextItems });
        pushCartToDbIfLoggedIn(nextItems, get().syncedUserId);
      },

      increaseQuantity: (productId, variant) => {
        const nextItems = get().items.map((item) => {
          if (item.productId === productId && item.variant === variant) {
            const nextQty = Math.min(item.stock, item.quantity + 1);
            return { ...item, quantity: Math.max(1, nextQty) };
          }
          return item;
        });
        set({ items: nextItems });
        pushCartToDbIfLoggedIn(nextItems, get().syncedUserId);
      },

      decreaseQuantity: (productId, variant) => {
        const nextItems = get().items.map((item) => {
          if (item.productId === productId && item.variant === variant) {
            return { ...item, quantity: Math.max(1, item.quantity - 1) };
          }
          return item;
        });
        set({ items: nextItems });
        pushCartToDbIfLoggedIn(nextItems, get().syncedUserId);
      },

      clearCart: () => {
        set({ items: [] });
        pushCartToDbIfLoggedIn([], get().syncedUserId);
      },

      resetLocalCartOnLogout: () => {
        set({ items: [], syncedUserId: null });
      },
    }),
    {
      name: "velora-cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
