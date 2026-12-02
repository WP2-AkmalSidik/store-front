"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { HookSvg } from "@/components/shared/hook-svg";
import { StorefrontHeader } from "@/components/shared/storefront-header";
import { useCartStore } from "@/stores/cart-store";

const FREE_SHIPPING_THRESHOLD = 250;
const SHIPPING_FEE = 15;
const emptySubscribe = () => () => {};

export function BagPageView() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const safeItems = mounted ? items : [];
  const totalQty = safeItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = safeItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const discount = appliedPromo === "MALEGA10" ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FEE;
  const total = discountedSubtotal + shipping;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - discountedSubtotal,
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === "MALEGA10") {
      setAppliedPromo("MALEGA10");
      setPromoFeedback("10% privilege discount applied.");
    } else {
      setAppliedPromo(null);
      setPromoFeedback("Invalid code. Try MALEGA10 for 10% off.");
    }
  };

  const checkoutHref = appliedPromo
    ? `/checkout?promo=${encodeURIComponent(appliedPromo)}`
    : "/checkout";

  return (
    <div className="flex min-h-screen w-full flex-col">
      <StorefrontHeader showCategories={false} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-32 pt-6 md:px-8 lg:pb-14">
        <div className="mb-6 flex items-center justify-between border-b border-dashed border-ink/15 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink"
          >
            <span>&larr;</span>
            <span>Back to The Rail</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-widest text-gold-deep">
            Shopping Bag
          </span>
        </div>

        {safeItems.length === 0 ? (
          <section className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border border-gold-deep/25 bg-wall-highlight/80 px-6 py-14 text-center">
            <HookSvg width={40} height={50} />
            <p className="font-mono text-xs uppercase tracking-widest text-gold-deep">
              Empty Bag
            </p>
            <h1 className="font-serif text-3xl text-ink">
              No pieces in your bag yet
            </h1>
            <p className="text-sm text-muted">
              Browse the wardrobe rail, choose your preferred size, and add
              pieces to begin checkout.
            </p>
            <Link
              href="/"
              className="mt-2 inline-flex h-12 items-center justify-center rounded-full bg-ink px-7 text-sm font-semibold text-gold-light transition-opacity hover:opacity-90"
            >
              Explore The Rail
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_0.85fr] lg:items-start lg:gap-10">
            <section aria-label="Bag items">
              <div className="mb-5 flex items-baseline justify-between">
                <div>
                  <h1 className="font-serif text-4xl tracking-tight text-ink">
                    Your Bag
                  </h1>
                  <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted">
                    {totalQty} {totalQty === 1 ? "piece" : "pieces"} selected
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearCart}
                  className="font-mono text-xs uppercase tracking-wider text-muted underline decoration-gold-deep/50 underline-offset-4 transition-colors hover:text-ink"
                >
                  Clear Bag
                </button>
              </div>

              <div className="mb-5 rounded-2xl border border-gold-deep/30 bg-wall-highlight/80 px-4 py-3">
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-muted">
                    {remainingForFreeShipping === 0
                      ? "Complimentary regular shipping unlocked"
                      : `Add $${remainingForFreeShipping} more for complimentary shipping`}
                  </span>
                  <span className="font-semibold text-gold-deep">
                    {Math.min(
                      100,
                      Math.round(
                        (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100,
                      ),
                    )}
                    %
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full rounded-full bg-gold transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <ul className="space-y-4">
                {safeItems.map((item) => (
                  <li
                    key={item.sku}
                    className="flex gap-4 rounded-2xl border border-[#dcd6cb] bg-wall-highlight/85 p-4 shadow-xs sm:gap-5 sm:p-5"
                  >
                    <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl border border-ink/8 bg-wall sm:h-32 sm:w-26">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="110px"
                        className="object-contain p-2"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-widest text-gold-deep">
                            SKU {item.sku}
                          </p>
                          <h2 className="mt-0.5 truncate font-serif text-2xl leading-tight text-ink">
                            {item.name}
                          </h2>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
                            <span className="rounded-full border border-ink/15 bg-wall px-2.5 py-0.5 text-ink">
                              Size {item.size}
                            </span>
                            <span>{item.colorName}</span>
                            <span>·</span>
                            <span>${item.unitPrice} each</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.sku)}
                          aria-label={`Remove ${item.name} size ${item.size}`}
                          className="rounded-full border border-transparent p-1.5 text-muted transition-colors hover:border-ink/15 hover:bg-wall hover:text-ink"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="16"
                            height="16"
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

                      <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink/12 pt-3">
                        <div className="inline-flex items-center rounded-full border border-gold-deep/35 bg-wall px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.sku, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="grid h-8 w-8 place-items-center rounded-full text-sm font-semibold text-ink transition-colors hover:bg-gold-soft"
                          >
                            −
                          </button>
                          <span className="min-w-8 text-center font-mono text-xs font-semibold text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.sku, item.quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="grid h-8 w-8 place-items-center rounded-full text-sm font-semibold text-ink transition-colors hover:bg-gold-soft"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-mono text-base font-semibold text-ink">
                          ${item.unitPrice * item.quantity}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="lg:sticky lg:top-24">
              <div className="rounded-3xl border border-gold-deep/35 bg-wall-highlight/90 p-6 shadow-md">
                <div className="flex items-center justify-between border-b border-dashed border-ink/15 pb-3">
                  <h2 className="font-serif text-2xl text-ink">
                    Order Summary
                  </h2>
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" />
                </div>

                <form onSubmit={handleApplyPromo} className="mt-4">
                  <label
                    htmlFor="mlg-promo"
                    className="block font-mono text-[11px] uppercase tracking-wider text-muted"
                  >
                    Privilege Code
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="mlg-promo"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Try MALEGA10"
                      className="h-12 min-w-0 flex-1 rounded-2xl border border-ink/15 bg-wall px-4 font-mono text-base uppercase text-ink placeholder:normal-case placeholder:text-muted transition-all focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/25 sm:h-10 sm:rounded-full sm:text-xs"
                    />
                    <button
                      type="submit"
                      className="h-12 shrink-0 rounded-2xl border border-gold-deep/45 bg-gold-soft px-5 font-mono text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:bg-gold sm:h-10 sm:rounded-full sm:px-4"
                    >
                      Apply
                    </button>
                  </div>
                  {promoFeedback && (
                    <p className="mt-1.5 font-mono text-[11px] text-gold-deep">
                      {promoFeedback}
                    </p>
                  )}
                </form>

                <dl className="mt-5 space-y-2.5 border-t border-dashed border-ink/15 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted">Subtotal</dt>
                    <dd className="font-mono font-medium text-ink">
                      ${subtotal}
                    </dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-gold-deep">
                      <dt>Discount ({appliedPromo})</dt>
                      <dd className="font-mono font-medium">-${discount}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-muted">Estimated Shipping</dt>
                    <dd className="font-mono font-medium text-ink">
                      {shipping === 0 ? "Complimentary" : `From $${shipping}`}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-ink/15 pt-3 text-base font-semibold text-ink">
                    <dt>Estimated Total</dt>
                    <dd className="font-mono text-lg">${total}</dd>
                  </div>
                </dl>

                <Link
                  href={checkoutHref}
                  className="mt-6 flex h-14 w-full items-center justify-between rounded-full bg-ink pl-6 pr-2.5 text-sm font-semibold text-wall transition-opacity hover:opacity-90"
                >
                  <span>Lanjut ke Checkout</span>
                  <span className="flex h-9 items-center gap-2 rounded-full bg-gold px-4 font-mono text-xs font-semibold text-ink">
                    <span>${total}</span>
                    <span>&rarr;</span>
                  </span>
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>

      {mounted && safeItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gold-deep/30 bg-wall-highlight/95 px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
          <Link
            href={checkoutHref}
            className="flex h-13 w-full items-center justify-between rounded-full bg-ink pl-6 pr-2 text-sm font-semibold text-wall"
          >
            <span>Lanjut ke Checkout ({totalQty})</span>
            <span className="flex h-9 items-center gap-2 rounded-full bg-gold px-4 font-mono text-xs font-semibold text-ink">
              <span>${total}</span>
              <span>&rarr;</span>
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
