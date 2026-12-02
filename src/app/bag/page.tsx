import { Suspense } from "react";
import { BagPageView } from "@/components/bag/bag-page-view";

export default function BagPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center font-mono text-xs uppercase tracking-widest text-muted">
          Loading Malega Store Bag...
        </div>
      }
    >
      <BagPageView />
    </Suspense>
  );
}
