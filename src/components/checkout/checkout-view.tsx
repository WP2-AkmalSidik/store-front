"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { HookSvg } from "@/components/shared/hook-svg";
import { StorefrontHeader } from "@/components/shared/storefront-header";
import {
  calculateCourierCost,
  COURIER_OPTIONS,
  INDONESIA_PROVINCES,
  isJabodetabek,
  PAYMENT_CHANNELS,
} from "@/data/indonesia-shipping";
import {
  GIFT_BOX_FEE,
  INSURANCE_FEE,
  isValidIndonesianPhone,
} from "@/lib/order-builder";
import { apiFetch } from "@/services/api-client";
import { useCartStore } from "@/stores/cart-store";
import { useOrderStore } from "@/stores/order-store";
import type {
  AddressLabel,
  CourierCode,
  OrderRecord,
  PaymentCategory,
  PaymentChannel,
} from "@/types/order";

const emptySubscribe = () => () => {};
const ADDRESS_LABELS: AddressLabel[] = [
  "Rumah",
  "Kantor",
  "Apartemen",
  "Lainnya",
];

const FIELD_CLASS =
  "h-12 w-full rounded-2xl border border-ink/15 bg-wall px-4 text-base text-ink placeholder:text-muted transition-all focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/25 sm:h-11 sm:rounded-xl sm:px-3.5 sm:text-sm";

const MONO_FIELD_CLASS =
  "h-12 w-full rounded-2xl border border-ink/15 bg-wall px-4 font-mono text-base text-ink placeholder:text-muted transition-all focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/25 sm:h-11 sm:rounded-xl sm:px-3.5 sm:text-sm";

const SELECT_CLASS =
  "h-12 w-full rounded-2xl border border-ink/15 bg-wall px-3.5 text-base text-ink transition-all focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/25 sm:h-11 sm:rounded-xl sm:px-3 sm:text-sm";

export function CheckoutView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPromo = searchParams.get("promo") ?? "";

  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const saveOrder = useOrderStore((s) => s.saveOrder);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // Recipient Info
  const [recipientName, setRecipientName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Indonesian Address
  const [addressLabel, setAddressLabel] = useState<AddressLabel>("Rumah");
  const [province, setProvince] = useState(INDONESIA_PROVINCES[0].name);
  const [city, setCity] = useState(INDONESIA_PROVINCES[0].cities[0]);
  const [district, setDistrict] = useState("");
  const [subDistrict, setSubDistrict] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [courierNote, setCourierNote] = useState("");

  // Courier & Add-ons
  const [courierCode, setCourierCode] = useState<CourierCode>("sicepat_best");
  const [useInsurance, setUseInsurance] = useState(true);
  const [useGiftBox, setUseGiftBox] = useState(false);

  // Payment
  const [paymentCategory, setPaymentCategory] =
    useState<PaymentCategory>("va");
  const [paymentChannel, setPaymentChannel] =
    useState<PaymentChannel>("bca_va");

  // Promo & Submission
  const [promoInput, setPromoInput] = useState(initialPromo);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(
    initialPromo.trim().toUpperCase() === "MALEGA10" ? "MALEGA10" : null,
  );
  const [promoMsg, setPromoMsg] = useState<string | null>(
    initialPromo.trim().toUpperCase() === "MALEGA10"
      ? "Kode MALEGA10 aktif (diskon 10%)."
      : null,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const safeItems = mounted ? items : [];
  const totalQty = safeItems.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = safeItems.reduce(
    (sum, it) => sum + it.unitPrice * it.quantity,
    0,
  );
  const discount = appliedPromo === "MALEGA10" ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);

  const inJabodetabek = isJabodetabek(province, city);
  const effectiveCourierCode =
    courierCode === "instant_sameday" && !inJabodetabek
      ? "jne_reg"
      : courierCode;

  const shippingCost = calculateCourierCost(
    effectiveCourierCode,
    province,
    afterDiscount,
  );
  const insuranceCost = useInsurance ? INSURANCE_FEE : 0;
  const giftBoxCost = useGiftBox ? GIFT_BOX_FEE : 0;
  const total = afterDiscount + shippingCost + insuranceCost + giftBoxCost;

  const currentProvinceObj =
    INDONESIA_PROVINCES.find((p) => p.name === province) ??
    INDONESIA_PROVINCES[0];

  const handleProvinceChange = (nextProv: string) => {
    setProvince(nextProv);
    const found = INDONESIA_PROVINCES.find((p) => p.name === nextProv);
    const nextCity = found?.cities[0] ?? "";
    setCity(nextCity);
    if (
      courierCode === "instant_sameday" &&
      !isJabodetabek(nextProv, nextCity)
    ) {
      setCourierCode("jne_reg");
    }
  };

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    if (
      courierCode === "instant_sameday" &&
      !isJabodetabek(province, nextCity)
    ) {
      setCourierCode("jne_reg");
    }
  };

  const handleCategoryChange = (cat: PaymentCategory) => {
    setPaymentCategory(cat);
    const group = PAYMENT_CHANNELS.find((g) => g.category === cat);
    if (group?.channels[0]) {
      setPaymentChannel(group.channels[0].id);
    }
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === "MALEGA10") {
      setAppliedPromo("MALEGA10");
      setPromoMsg("Kode MALEGA10 aktif (diskon 10%).");
    } else {
      setAppliedPromo(null);
      setPromoMsg("Kode tidak valid. Coba MALEGA10 untuk diskon 10%.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!recipientName.trim()) {
      setFormError("Nama lengkap penerima wajib diisi.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setFormError("Alamat email valid wajib diisi.");
      return;
    }
    if (!isValidIndonesianPhone(phone)) {
      setFormError(
        "Nomor HP / WhatsApp harus format Indonesia yang valid (contoh: 081234567890 atau +6281234567890).",
      );
      return;
    }
    if (!district.trim() || !subDistrict.trim()) {
      setFormError("Kecamatan dan Kelurahan/Desa wajib dilengkapi.");
      return;
    }
    if (!/^\d{5}$/.test(postalCode.trim())) {
      setFormError("Kode pos harus berupa 5 digit angka (contoh: 12190).");
      return;
    }
    if (streetAddress.trim().length < 10) {
      setFormError(
        "Alamat jalan wajib diisi lengkap (nama jalan, nomor rumah, RT/RW).",
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch<{ data: OrderRecord }>("/api/v1/orders", {
        method: "POST",
        body: {
          address: {
            recipientName: recipientName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            label: addressLabel,
            province,
            city,
            district: district.trim(),
            subDistrict: subDistrict.trim(),
            postalCode: postalCode.trim(),
            streetAddress: streetAddress.trim(),
            courierNote: courierNote.trim() || undefined,
          },
          courierCode: effectiveCourierCode,
          paymentCategory,
          paymentChannel,
          promoCode: appliedPromo,
          useInsurance,
          useGiftBox,
          items: safeItems,
        },
      });

      saveOrder(response.data);
      clearCart();
      router.push(`/orders/${response.data.orderNumber}?placed=1`);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses pesanan.",
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <StorefrontHeader showCategories={false} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-32 pt-6 md:px-8 lg:pb-14">
        <div className="mb-6 flex items-center justify-between border-b border-dashed border-ink/15 pb-4">
          <Link
            href="/bag"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink"
          >
            <span>&larr;</span>
            <span>Kembali ke Bag</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-widest text-gold-deep">
            Checkout Nasional Indonesia
          </span>
        </div>

        {safeItems.length === 0 ? (
          <section className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border border-gold-deep/25 bg-wall-highlight/85 px-6 py-14 text-center">
            <HookSvg width={40} height={50} />
            <p className="font-mono text-xs uppercase tracking-widest text-gold-deep">
              Bag Kosong
            </p>
            <h1 className="font-serif text-3xl text-ink">
              Belum ada produk untuk di-checkout
            </h1>
            <p className="text-sm text-muted">
              Pilih pakaian dari rail terlebih dahulu sebelum melanjutkan ke
              pengiriman.
            </p>
            <Link
              href="/"
              className="mt-2 inline-flex h-12 items-center justify-center rounded-full bg-ink px-7 text-sm font-semibold text-gold-light"
            >
              Lihat Koleksi
            </Link>
          </section>
        ) : (
          <form
            id="malega-checkout-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_0.85fr] lg:items-start lg:gap-10"
          >
            {/* Left Column: Indonesian National Checkout Sections */}
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-4xl tracking-tight text-ink">
                  Pengiriman &amp; Pembayaran
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Lengkapi data penerima dan alamat Indonesia untuk kalkulasi
                  kurir nasional serta pelacakan resi otomatis.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-red-800/30 bg-red-50/90 px-4 py-3 text-sm text-red-900"
                >
                  {formError}
                </div>
              )}

              {/* 1. Data Penerima */}
              <section className="rounded-3xl border border-[#dcd6cb] bg-wall-highlight/85 p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between border-b border-dashed border-ink/15 pb-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-gold-deep">
                    01 · Data Penerima
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="recipientName"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Nama Lengkap Penerima *
                    </label>
                    <input
                      id="recipientName"
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Contoh: Raka Pratama"
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      No. Handphone / WhatsApp *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="081234567890"
                      className={MONO_FIELD_CLASS}
                    />
                    <p className="mt-1 text-[11px] text-muted">
                      Untuk koordinasi kurir &amp; notifikasi resi.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>
              </section>

              {/* 2. Alamat Pengiriman Lengkap */}
              <section className="rounded-3xl border border-[#dcd6cb] bg-wall-highlight/85 p-5 sm:p-6">
                <div className="mb-4 flex flex-col gap-3 border-b border-dashed border-ink/15 pb-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-mono text-xs uppercase tracking-widest text-gold-deep">
                    02 · Alamat Pengiriman Indonesia
                  </span>
                  <div className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto sm:flex-wrap">
                    {ADDRESS_LABELS.map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setAddressLabel(lbl)}
                        className={`h-9 rounded-full px-2 font-mono text-[11px] transition-colors sm:h-auto sm:px-3 sm:py-1 ${
                          addressLabel === lbl
                            ? "bg-gold text-ink font-semibold"
                            : "border border-ink/15 bg-wall text-muted hover:text-ink"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="province"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Provinsi *
                    </label>
                    <select
                      id="province"
                      value={province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      {INDONESIA_PROVINCES.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="city"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Kota / Kabupaten *
                    </label>
                    <select
                      id="city"
                      value={city}
                      onChange={(e) => handleCityChange(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      {currentProvinceObj.cities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="district"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Kecamatan *
                    </label>
                    <input
                      id="district"
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Contoh: Kebayoran Baru"
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="subDistrict"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Kelurahan / Desa *
                    </label>
                    <input
                      id="subDistrict"
                      type="text"
                      required
                      value={subDistrict}
                      onChange={(e) => setSubDistrict(e.target.value)}
                      placeholder="Contoh: Senopati"
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="streetAddress"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Alamat Lengkap (Jalan, No. Rumah, RT/RW, Gedung) *
                    </label>
                    <textarea
                      id="streetAddress"
                      required
                      rows={3}
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="Contoh: Jl. Senopati Raya No. 48, RT 04/RW 02"
                      className="w-full rounded-2xl border border-ink/15 bg-wall px-4 py-3 text-base text-ink placeholder:text-muted transition-all focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/25 sm:rounded-xl sm:px-3.5 sm:py-2.5 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="postalCode"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Kode Pos (5 Digit) *
                    </label>
                    <input
                      id="postalCode"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      required
                      value={postalCode}
                      onChange={(e) =>
                        setPostalCode(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="12190"
                      className={MONO_FIELD_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="courierNote"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-muted"
                    >
                      Patokan / Catatan Kurir (Opsional)
                    </label>
                    <input
                      id="courierNote"
                      type="text"
                      value={courierNote}
                      onChange={(e) => setCourierNote(e.target.value)}
                      placeholder="Contoh: Pagar hitam, titip ke satpam"
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>
              </section>

              {/* 3. Kurir & Layanan Pengiriman Nasional */}
              <section className="rounded-3xl border border-[#dcd6cb] bg-wall-highlight/85 p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between border-b border-dashed border-ink/15 pb-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-gold-deep">
                    03 · Kurir &amp; Pengiriman
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    Tujuan: {city}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {COURIER_OPTIONS.map((c) => {
                    const unavailable =
                      Boolean(c.jabodetabekOnly) && !inJabodetabek;
                    const cost = calculateCourierCost(
                      c.code,
                      province,
                      afterDiscount,
                    );
                    const selected = effectiveCourierCode === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setCourierCode(c.code)}
                        className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                          unavailable
                            ? "cursor-not-allowed border-dashed border-ink/15 bg-wall/50 opacity-50"
                            : selected
                              ? "border-gold-deep bg-gold-soft ring-1 ring-gold-deep"
                              : "border-ink/15 bg-wall hover:border-gold-deep/60"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {c.name} ·{" "}
                            <span className="font-normal">{c.service}</span>
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-muted">
                            {unavailable ? "Khusus Jabodetabek" : `Estimasi ${c.etaText}`}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold text-ink">
                          {cost === 0 ? "Gratis" : `$${cost}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Add-ons: Insurance & Gift Box */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-dashed border-ink/15 pt-4 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-ink/12 bg-wall px-3.5 py-2.5">
                    <span className="flex items-center gap-2.5 text-xs font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={useInsurance}
                        onChange={(e) => setUseInsurance(e.target.checked)}
                        className="h-4 w-4 accent-gold-deep"
                      />
                      <span>Asuransi Pengiriman</span>
                    </span>
                    <span className="font-mono text-xs text-muted">
                      +${INSURANCE_FEE}
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-ink/12 bg-wall px-3.5 py-2.5">
                    <span className="flex items-center gap-2.5 text-xs font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={useGiftBox}
                        onChange={(e) => setUseGiftBox(e.target.checked)}
                        className="h-4 w-4 accent-gold-deep"
                      />
                      <span>Exclusive Malega Hardbox</span>
                    </span>
                    <span className="font-mono text-xs text-muted">
                      +${GIFT_BOX_FEE}
                    </span>
                  </label>
                </div>
              </section>

              {/* 4. Metode Pembayaran */}
              <section className="rounded-3xl border border-[#dcd6cb] bg-wall-highlight/85 p-5 sm:p-6">
                <div className="mb-4 border-b border-dashed border-ink/15 pb-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-gold-deep">
                    04 · Metode Pembayaran
                  </span>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {PAYMENT_CHANNELS.map((group) => (
                    <button
                      key={group.category}
                      type="button"
                      onClick={() => handleCategoryChange(group.category)}
                      className={`min-h-10 rounded-xl px-3 py-2 font-mono text-xs transition-colors sm:min-h-0 sm:rounded-full sm:px-3.5 sm:py-1.5 ${
                        paymentCategory === group.category
                          ? "bg-ink text-gold-light font-semibold"
                          : "border border-ink/15 bg-wall text-muted hover:text-ink"
                      }`}
                    >
                      {group.categoryLabel.split(" (")[0]}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    PAYMENT_CHANNELS.find((g) => g.category === paymentCategory)
                      ?.channels ?? []
                  ).map((ch) => {
                    const active = paymentChannel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setPaymentChannel(ch.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all ${
                          active
                            ? "border-gold-deep bg-gold-soft ring-1 ring-gold-deep"
                            : "border-ink/15 bg-wall hover:border-gold-deep/60"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {ch.label}
                          </p>
                          <p className="font-mono text-[11px] text-muted">
                            {ch.hint}
                          </p>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border ${
                            active
                              ? "border-4 border-gold-deep bg-ink"
                              : "border-ink/30"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Column: Sticky Order Summary */}
            <aside className="lg:sticky lg:top-24">
              <div className="rounded-3xl border border-gold-deep/35 bg-wall-highlight/95 p-6 shadow-md">
                <div className="flex items-center justify-between border-b border-dashed border-ink/15 pb-3">
                  <h2 className="font-serif text-2xl text-ink">
                    Ringkasan Pesanan
                  </h2>
                  <span className="font-mono text-xs text-muted">
                    {totalQty} item
                  </span>
                </div>

                {/* Mini Item Preview */}
                <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                  {safeItems.map((item) => (
                    <li
                      key={item.sku}
                      className="flex items-center gap-3 rounded-xl border border-ink/8 bg-wall/70 p-2.5"
                    >
                      <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-wall-highlight">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-base text-ink">
                          {item.name}
                        </p>
                        <p className="font-mono text-[10px] uppercase text-muted">
                          {item.colorName} · {item.size} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-ink">
                        ${item.unitPrice * item.quantity}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Promo */}
                <div className="mt-4 flex gap-2 border-t border-dashed border-ink/15 pt-4">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Kode promo (MALEGA10)"
                    className="h-12 min-w-0 flex-1 rounded-2xl border border-ink/15 bg-wall px-4 font-mono text-base uppercase text-ink placeholder:normal-case placeholder:text-muted transition-all focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/25 sm:h-10 sm:rounded-full sm:px-3.5 sm:text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-12 shrink-0 rounded-2xl border border-gold-deep/45 bg-gold-soft px-5 font-mono text-xs font-semibold uppercase text-ink hover:bg-gold sm:h-10 sm:rounded-full sm:px-4"
                  >
                    Pakai
                  </button>
                </div>
                {promoMsg && (
                  <p className="mt-1.5 font-mono text-[11px] text-gold-deep">
                    {promoMsg}
                  </p>
                )}

                <dl className="mt-4 space-y-2 border-t border-dashed border-ink/15 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted">Subtotal</dt>
                    <dd className="font-mono text-ink">${subtotal}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-gold-deep">
                      <dt>Diskon ({appliedPromo})</dt>
                      <dd className="font-mono">-${discount}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-muted">Ongkos Kirim</dt>
                    <dd className="font-mono text-ink">
                      {shippingCost === 0 ? "Gratis" : `$${shippingCost}`}
                    </dd>
                  </div>
                  {insuranceCost > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-muted">Asuransi Pengiriman</dt>
                      <dd className="font-mono text-ink">${insuranceCost}</dd>
                    </div>
                  )}
                  {giftBoxCost > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-muted">Malega Hardbox</dt>
                      <dd className="font-mono text-ink">${giftBoxCost}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-dashed border-ink/15 pt-3 text-base font-semibold text-ink">
                    <dt>Total Tagihan</dt>
                    <dd className="font-mono text-lg">${total}</dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-5 hidden h-14 w-full items-center justify-between rounded-full bg-ink pl-6 pr-2.5 text-sm font-semibold text-wall transition-opacity hover:opacity-90 disabled:opacity-60 lg:flex"
                >
                  <span>
                    {submitting ? "Membuat Pesanan..." : "Buat Pesanan & Bayar"}
                  </span>
                  <span className="flex h-9 items-center gap-2 rounded-full bg-gold px-4 font-mono text-xs font-semibold text-ink">
                    <span>${total}</span>
                    <span>&rarr;</span>
                  </span>
                </button>
              </div>
            </aside>
          </form>
        )}
      </main>

      {/* Mobile Sticky Pay Button */}
      {mounted && safeItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gold-deep/30 bg-wall-highlight/95 px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
          <button
            type="submit"
            form="malega-checkout-form"
            disabled={submitting}
            className="flex h-13 w-full items-center justify-between rounded-full bg-ink pl-6 pr-2 text-sm font-semibold text-wall disabled:opacity-60"
          >
            <span>
              {submitting ? "Memproses..." : `Bayar Sekarang (${totalQty})`}
            </span>
            <span className="flex h-9 items-center gap-2 rounded-full bg-gold px-4 font-mono text-xs font-semibold text-ink">
              <span>${total}</span>
              <span>&rarr;</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
