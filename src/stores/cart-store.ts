"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SizeCode } from "@/types/product";

export interface CartItem {
  productId: string;
  slug: string;
  sku: string;
  name: string;
  colorName: string;
  size: SizeCode;
  unitPrice: number;
  imageUrl: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  removeItem: (sku: string) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isDrawerOpen: false,
      addItem: (incoming, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.sku === incoming.sku);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.sku === incoming.sku
                  ? { ...i, quantity: i.quantity + quantity }
                  : i,
              ),
            };
          }
          return {
            items: [...state.items, { ...incoming, quantity }],
          };
        }),
      updateQuantity: (sku, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.sku !== sku)
              : state.items.map((i) =>
                  i.sku === sku ? { ...i, quantity } : i,
                ),
        })),
      removeItem: (sku) =>
        set((state) => ({
          items: state.items.filter((i) => i.sku !== sku),
        })),
      clearCart: () => set({ items: [] }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
    }),
    {
      name: "malega-store-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
