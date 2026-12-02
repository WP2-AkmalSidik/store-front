"use client";

import {
  StorefrontEmptyState,
  StorefrontErrorState,
  StorefrontSkeleton,
} from "@/components/shared/storefront-states";
import { useCatalogQuery } from "@/hooks/use-catalog";
import { useViewportMode } from "@/hooks/use-viewport";

export default function HomePage() {
  const viewport = useViewportMode();
  const { data, isLoading, isError, error, refetch } = useCatalogQuery();

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-between px-4 py-8 md:px-8">
      <header className="flex w-full max-w-6xl items-center justify-between border-b border-border-subtle pb-4">
        <span className="font-serif text-2xl tracking-tight text-ink">
          Malega Store
        </span>
        <span className="font-mono text-xs uppercase tracking-widest text-muted">
          Phase 1 · {viewport} mode
        </span>
      </header>

      <section className="flex w-full max-w-6xl flex-1 flex-col items-center justify-center py-8">
        {isLoading && <StorefrontSkeleton />}

        {isError && (
          <StorefrontErrorState
            message={error instanceof Error ? error.message : undefined}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !isError && data && data.items.length === 0 && (
          <StorefrontEmptyState onReset={() => refetch()} />
        )}

        {!isLoading && !isError && data && data.items.length > 0 && (
          <div className="w-full space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="font-serif text-3xl text-ink">
                Catalog API Connected ({data.total} pieces)
              </h1>
              <p className="font-mono text-xs text-muted">
                GET /api/v1/products · Page {data.page}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {data.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-border-subtle bg-wall-highlight/70 p-4"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between font-mono text-xs text-muted">
                      <span>No. {String(item.indexNumber).padStart(2, "0")}</span>
                      <span>${item.price}</span>
                    </div>
                    <h2 className="font-serif text-xl text-ink">{item.name}</h2>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full border border-ink/20"
                        style={{ backgroundColor: item.swatchHex }}
                      />
                      <span>{item.colorName}</span>
                    </div>
                  </div>
                  <p className="mt-4 font-mono text-[11px] text-muted">
                    {item.variants.filter((v) => v.isAvailable).length}/
                    {item.variants.length} sizes in stock
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <footer className="w-full max-w-6xl border-t border-border-subtle pt-4 text-center font-mono text-xs text-muted">
        Malega Store · Enterprise Architecture Foundation
      </footer>
    </main>
  );
}
