"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  StorefrontHeader,
  type CategoryFilter,
} from "@/components/shared/storefront-header";
import {
  StorefrontEmptyState,
  StorefrontErrorState,
  StorefrontSkeleton,
} from "@/components/shared/storefront-states";
import { useCatalogQuery } from "@/hooks/use-catalog";
import { useViewportMode } from "@/hooks/use-viewport";

const DesktopRailStorefront = dynamic(
  () =>
    import("@/components/storefront/desktop/desktop-rail-storefront").then(
      (mod) => mod.DesktopRailStorefront,
    ),
  {
    ssr: false,
    loading: () => <StorefrontSkeleton />,
  },
);

const MobileStorefront = dynamic(
  () =>
    import("@/components/storefront/mobile/mobile-storefront").then(
      (mod) => mod.MobileStorefront,
    ),
  {
    ssr: false,
    loading: () => <StorefrontSkeleton />,
  },
);

export function StorefrontShell() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const viewport = useViewportMode();
  const { data, isLoading, isError, error, refetch } = useCatalogQuery({
    category,
  });

  const catalogKey = data?.items.map((p) => p.id).join(",") ?? "";

  return (
    <div className="flex min-h-screen w-full flex-col">
      <StorefrontHeader
        category={category}
        onCategoryChange={setCategory}
      />

      <main className="flex flex-1 flex-col items-center justify-center">
        {(isLoading || viewport === null) && <StorefrontSkeleton />}

        {!isLoading && viewport !== null && isError && (
          <StorefrontErrorState
            message={error instanceof Error ? error.message : undefined}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading &&
          viewport !== null &&
          !isError &&
          data &&
          data.items.length === 0 && (
            <StorefrontEmptyState onReset={() => setCategory("all")} />
          )}

        {!isLoading &&
          viewport !== null &&
          !isError &&
          data &&
          data.items.length > 0 && (
            <>
              {viewport === "desktop" ? (
                <DesktopRailStorefront
                  key={catalogKey}
                  products={data.items}
                />
              ) : (
                <MobileStorefront
                  key={catalogKey}
                  products={data.items}
                />
              )}
            </>
          )}
      </main>

      <footer className="w-full border-t border-gold/25 bg-ink px-4 py-4 text-center font-mono text-xs tracking-wider text-wall/65 md:px-8">
        © 2026 <span className="text-gold">Malega Apparel</span> · All rights reserved
      </footer>
    </div>
  );
}
