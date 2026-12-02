"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SHIPPING_STAGE_SEQUENCE } from "@/data/indonesia-shipping";
import { buildTimelineUpTo, SAMPLE_DEMO_ORDER } from "@/lib/order-builder";
import type { OrderRecord } from "@/types/order";

interface OrderStoreState {
  orders: OrderRecord[];
  saveOrder: (order: OrderRecord) => void;
  advanceOrderStage: (orderNumber: string) => void;
}

export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set) => ({
      orders: [SAMPLE_DEMO_ORDER],
      saveOrder: (order) =>
        set((state) => {
          const exists = state.orders.some(
            (o) => o.orderNumber === order.orderNumber,
          );
          if (exists) {
            return {
              orders: state.orders.map((o) =>
                o.orderNumber === order.orderNumber ? order : o,
              ),
            };
          }
          return { orders: [order, ...state.orders] };
        }),
      advanceOrderStage: (orderNumber) =>
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.orderNumber !== orderNumber) return order;
            const currentIdx = SHIPPING_STAGE_SEQUENCE.findIndex(
              (s) => s.key === order.currentStage,
            );
            const nextIdx = Math.min(
              SHIPPING_STAGE_SEQUENCE.length - 1,
              currentIdx + 1,
            );
            const nextStage = SHIPPING_STAGE_SEQUENCE[nextIdx].key;
            return {
              ...order,
              currentStage: nextStage,
              timeline: buildTimelineUpTo(
                nextStage,
                order.createdAtIso,
                order.address.city,
                order.courier.name,
              ),
            };
          }),
        })),
    }),
    {
      name: "malega-store-orders",
    },
  ),
);
