import { Suspense } from "react";
import { OrderTrackingView } from "@/components/orders/order-tracking-view";

export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center font-mono text-xs uppercase tracking-widest text-muted">
          Memuat Pelacakan Pesanan...
        </div>
      }
    >
      <OrderTrackingView />
    </Suspense>
  );
}
