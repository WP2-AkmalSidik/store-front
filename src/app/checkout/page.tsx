import { Suspense } from "react";
import { CheckoutView } from "@/components/checkout/checkout-view";

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center font-mono text-xs uppercase tracking-widest text-muted">
          Memuat Halaman Checkout...
        </div>
      }
    >
      <CheckoutView />
    </Suspense>
  );
}
