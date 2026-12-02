"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CartDrawer } from "@/components/shared/cart-drawer";
import { useCartStore } from "@/stores/cart-store";

export type CategoryFilter = "all" | "tees" | "shirts" | "knitwear" | "fleece";

const CATEGORIES: Array<{ value: CategoryFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "tees", label: "Tees" },
  { value: "shirts", label: "Shirts" },
  { value: "knitwear", label: "Knitwear" },
  { value: "fleece", label: "Fleece" },
];

interface StorefrontHeaderProps {
  category?: CategoryFilter;
  onCategoryChange?: (category: CategoryFilter) => void;
  showCategories?: boolean;
}

const emptySubscribe = () => () => {};

export function StorefrontHeader({
  category = "all",
  onCategoryChange,
  showCategories = true,
}: StorefrontHeaderProps) {
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const totalQty = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-gold-deep/20 bg-wall/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3.5 md:flex-nowrap md:px-8 md:py-4">
        <Link href="/" className="group flex items-baseline gap-3">
          <span className="font-serif text-2xl tracking-tight text-ink transition-colors group-hover:text-gold-deep">
            Malega Store
          </span>
          <span className="hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-gold-deep sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            AW26 Collection
          </span>
        </Link>

        <div className="flex items-center gap-2.5 md:order-3">
          <Link
            href="/bag"
            className="hidden rounded-full px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink sm:inline-flex"
          >
            View Bag
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            className="flex items-center gap-2 rounded-full border border-gold-deep/40 bg-wall-highlight/90 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-ink shadow-xs transition-all hover:border-gold-deep hover:bg-gold-soft"
            aria-label={`Shopping bag with ${totalQty} items`}
          >
            <span>Bag</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold transition-colors ${
                totalQty > 0
                  ? "bg-gold text-ink"
                  : "bg-ink text-wall"
              }`}
            >
              {totalQty}
            </span>
          </button>
        </div>

        {showCategories && onCategoryChange && (
          <nav
            aria-label="Product categories"
            className="order-3 -mx-4 flex w-[calc(100%+2rem)] items-center gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:order-2 md:mx-0 md:w-auto md:overflow-visible md:px-0 md:pb-0"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => onCategoryChange(cat.value)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-all ${
                    active
                      ? "border border-gold-deep/40 bg-gold text-ink font-semibold shadow-xs"
                      : "text-muted hover:bg-gold-soft hover:text-ink"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
      <CartDrawer />
    </>
  );
}
