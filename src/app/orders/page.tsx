"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { StorefrontHeader } from "@/components/shared/storefront-header";
import { SHIPPING_STAGE_SEQUENCE } from "@/data/indonesia-shipping";
import { useOrderStore } from "@/stores/order-store";

const emptySubscribe = () => () => {};

function getStageLabel(stageKey: string): string {
  return (
    SHIPPING_STAGE_SEQUENCE.find((s) => s.key === stageKey)?.shortLabel ??
    stageKey
  );
}

export default function OrdersIndexPage() {
  const router = useRouter();
  const orders = useOrderStore((s) => s.orders);
  const [lookupInput, setLookupInput] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const safeOrders = mounted ? orders : [];

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const query = lookupInput.trim().toUpperCase();
    if (!query) return;

    const match = safeOrders.find(
      (o) =>
        o.orderNumber.toUpperCase() === query ||
        o.trackingNumber.toUpperCase() === query,
    );

    if (match) {
      setLookupError(null);
      router.push(`/orders/${match.orderNumber}`);
      return;
    }

    // Also allow direct navigation for server-stored order numbers
    if (query.startsWith("MLG-")) {
      setLookupError(null);
      router.push(`/orders/${query}`);
      return;
    }

    setLookupError(
      "Nomor pesanan atau resi tidak ditemukan. Coba contoh: MLG-260801",
    );
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <StorefrontHeader showCategories={false} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 md:px-8">
        <div className="mb-6 flex items-center justify-between border-b border-dashed border-ink/15 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink"
          >
            <span>&larr;</span>
            <span>Kembali ke Rail</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-widest text-gold-deep">
            Lacak Pengiriman
          </span>
        </div>

        <section className="mb-8 rounded-3xl border border-gold-deep/35 bg-wall-highlight/90 p-5 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-gold-deep">
            Malega Logistics Tracker
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Lacak Tahapan Pengiriman
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Masukkan nomor pesanan (<code className="font-mono text-ink">MLG-xxxxxx</code>)
            atau nomor resi kurir untuk melihat progres pengemasan dan pengiriman.
          </p>

          <form
            onSubmit={handleLookup}
            className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative w-full sm:flex-1">
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              >
                <circle
                  cx="11"
                  cy="11"
                  r="7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M16.5 16.5L21 21"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Contoh: MLG-260801"
                className="h-12 w-full rounded-2xl border border-ink/15 bg-wall pl-11 pr-4 font-mono text-base uppercase text-ink placeholder:normal-case placeholder:text-muted transition-all focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/25 sm:rounded-full sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="h-12 w-full shrink-0 rounded-2xl bg-ink px-7 text-sm font-semibold text-gold-light transition-opacity hover:opacity-90 sm:w-auto sm:rounded-full"
            >
              Lacak Resi
            </button>
          </form>

          {lookupError && (
            <p className="mt-2.5 font-mono text-xs text-red-700">
              {lookupError}
            </p>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-serif text-2xl text-ink">
              Riwayat Pesanan Anda
            </h2>
            <span className="font-mono text-xs text-muted">
              {safeOrders.length} pesanan
            </span>
          </div>

          <div className="space-y-3.5">
            {safeOrders.map((order) => (
              <Link
                key={order.orderNumber}
                href={`/orders/${order.orderNumber}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dcd6cb] bg-wall-highlight/85 p-5 transition-all hover:border-gold-deep sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold text-ink">
                      {order.orderNumber}
                    </span>
                    <span className="rounded-full bg-gold px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
                      {getStageLabel(order.currentStage)}
                    </span>
                    {order.orderNumber === "MLG-260801" && (
                      <span className="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[10px] uppercase text-muted">
                        Contoh Tracking
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-ink">
                    {order.address.recipientName} · {order.address.city},{" "}
                    {order.address.province}
                  </p>
                  <p className="font-mono text-xs text-muted">
                    Resi: {order.trackingNumber} · {order.courier.name} (
                    {order.courier.service})
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-dashed border-ink/12 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="font-mono text-base font-semibold text-ink">
                      ${order.pricing.total}
                    </p>
                    <p className="font-mono text-[11px] text-muted">
                      {order.items.reduce((s, it) => s + it.quantity, 0)} item
                    </p>
                  </div>
                  <span className="inline-flex h-9 items-center rounded-full border border-gold-deep/40 bg-gold-soft px-4 font-mono text-xs font-semibold text-ink">
                    Detail &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
