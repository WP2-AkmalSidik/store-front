"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { HookSvg } from "@/components/shared/hook-svg";
import { useCartStore } from "@/stores/cart-store";

const FREE_SHIPPING_THRESHOLD = 250;
const SHIPPING_FEE = 15;
const emptySubscribe = () => () => {};

export function CartDrawer() {
  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeDrawer, isOpen]);

  const safeItems = mounted ? items : [];
  const totalQty = safeItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = safeItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal,
  );

  return (
    <div
      className={`fixed inset-0 z-70 transition-all duration-300 ${
        isOpen
          ? "pointer-events-auto visible"
          : "pointer-events-none invisible"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-ink/45 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeDrawer}
      />

      {/* Drawer Panel: Bottom sheet on mobile, right slide-over on desktop */}
      <aside
        className={`absolute bottom-0 left-0 right-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-3xl border-t border-gold/40 bg-wall shadow-2xl transition-transform duration-350 ease-(--ease-rail) md:bottom-0 md:left-auto md:top-0 md:max-h-none md:w-full md:max-w-[440px] md:rounded-l-3xl md:rounded-tr-none md:border-l md:border-t-0 ${
          isOpen
            ? "translate-y-0 md:translate-x-0"
            : "translate-y-full md:translate-x-full md:translate-y-0"
        }`}
      >
        {/* Drawer Header */}
        <div className="border-b border-gold/25 bg-ink px-5 pb-4 pt-2.5 text-wall md:px-6 md:pt-4">
          {/* Mobile grab handle */}
          <div className="mb-2 flex justify-center md:hidden" aria-hidden="true">
            <span className="h-1 w-11 rounded-full bg-gold/60" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-gold">
                Malega Apparel
              </p>
              <h2 className="font-serif text-2xl leading-tight text-wall">
                Your Bag ({totalQty})
              </h2>
            </div>

            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close bag"
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-white/10 text-wall transition-transform hover:rotate-90 hover:bg-gold hover:text-ink"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Complimentary Shipping Progress Bar */}
        {safeItems.length > 0 && (
          <div className="border-b border-ink/8 bg-wall-highlight/70 px-5 py-2.5 md:px-6">
            <p className="font-mono text-[11px] text-muted">
              {remainingForFreeShipping === 0 ? (
                <span className="text-ink">
                  Complimentary express shipping unlocked
                </span>
              ) : (
                <>
                  Add <b className="text-ink">${remainingForFreeShipping}</b>{" "}
                  more for complimentary shipping
                </>
              )}
            </p>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-ink/10">
              <div
                className="h-full rounded-full bg-gold transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 md:px-6">
          {safeItems.length === 0 ? (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 py-8 text-center">
              <HookSvg width={36} height={45} />
              <h3 className="font-serif text-2xl text-ink">
                Your bag is empty
              </h3>
              <p className="max-w-xs text-sm text-muted">
                Take any garment down from the rail and select a size to add it
                to your bag.
              </p>
              <button
                type="button"
                onClick={closeDrawer}
                className="mt-2 rounded-full border border-gold-deep/40 bg-gold px-5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink transition-opacity hover:opacity-90"
              >
                Browse The Rail
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {safeItems.map((item) => (
                <li
                  key={item.sku}
                  className="flex gap-3.5 rounded-2xl border border-ink/10 bg-wall-highlight/80 p-3"
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-wall">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-serif text-lg leading-tight text-ink">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-muted">
                          {item.colorName} · Size {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.sku)}
                        aria-label={`Remove ${item.name} size ${item.size}`}
                        className="shrink-0 rounded-full p-1 text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="15"
                          height="15"
                          aria-hidden="true"
                        >
                          <path
                            d="M6 6l12 12M18 6L6 18"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-ink/15 bg-wall px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="grid h-7 w-7 place-items-center rounded-full text-sm font-medium text-ink hover:bg-gold-soft"
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center font-mono text-xs font-semibold text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity + 1)
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                          className="grid h-7 w-7 place-items-center rounded-full text-sm font-medium text-ink hover:bg-gold-soft"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold text-ink">
                        ${item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {safeItems.length > 0 && (
          <div className="border-t border-gold-deep/25 bg-wall-highlight/90 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 md:px-6">
            <div className="mb-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-mono text-ink">${subtotal}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span className="font-mono text-ink">
                  {shipping === 0 ? "Complimentary" : `$${shipping}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-ink/15 pt-2 font-medium text-ink">
                <span>Estimated Total</span>
                <span className="font-mono text-base font-semibold">
                  ${total}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_1.4fr] gap-2.5">
              <Link
                href="/bag"
                onClick={closeDrawer}
                className="flex h-12 items-center justify-center rounded-full border border-gold-deep/45 bg-wall text-sm font-semibold text-ink transition-colors hover:bg-gold-soft"
              >
                View Bag
              </Link>
              <Link
                href="/bag?checkout=1"
                onClick={closeDrawer}
                className="flex h-12 items-center justify-between rounded-full bg-ink pl-5 pr-2 text-sm font-semibold text-wall transition-opacity hover:opacity-90"
              >
                <span>Checkout</span>
                <span className="flex h-8 items-center rounded-full bg-gold px-3 font-mono text-xs font-semibold text-ink">
                  ${total}
                </span>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
