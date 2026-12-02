import type {
  CourierOption,
  PaymentCategory,
  PaymentChannel,
  ShippingStageKey,
} from "@/types/order";

export interface ProvinceConfig {
  name: string;
  zoneMultiplier: number; // 1 = Jabodetabek, 1.2 = Java, 1.6 = Outside Java
  cities: string[];
}

export const INDONESIA_PROVINCES: ProvinceConfig[] = [
  {
    name: "DKI Jakarta",
    zoneMultiplier: 1,
    cities: [
      "Jakarta Selatan",
      "Jakarta Pusat",
      "Jakarta Barat",
      "Jakarta Timur",
      "Jakarta Utara",
    ],
  },
  {
    name: "Jawa Barat",
    zoneMultiplier: 1.15,
    cities: [
      "Bandung",
      "Bekasi",
      "Bogor",
      "Depok",
      "Cimahi",
      "Tasikmalaya",
      "Cirebon",
    ],
  },
  {
    name: "Banten",
    zoneMultiplier: 1.1,
    cities: [
      "Tangerang Selatan",
      "Kota Tangerang",
      "Kabupaten Tangerang",
      "Serang",
      "Cilegon",
    ],
  },
  {
    name: "Jawa Tengah",
    zoneMultiplier: 1.25,
    cities: ["Semarang", "Surakarta (Solo)", "Magelang", "Pekalongan", "Purwokerto"],
  },
  {
    name: "DI Yogyakarta",
    zoneMultiplier: 1.25,
    cities: ["Kota Yogyakarta", "Sleman", "Bantul", "Kulon Progo"],
  },
  {
    name: "Jawa Timur",
    zoneMultiplier: 1.3,
    cities: ["Surabaya", "Malang", "Sidoarjo", "Kediri", "Banyuwangi"],
  },
  {
    name: "Bali",
    zoneMultiplier: 1.45,
    cities: ["Denpasar", "Badung (Canggu / Seminyak)", "Gianyar (Ubud)", "Tabanan"],
  },
  {
    name: "Sumatera Utara",
    zoneMultiplier: 1.65,
    cities: ["Medan", "Binjai", "Deli Serdang", "Pematangsiantar"],
  },
  {
    name: "Sumatera Selatan",
    zoneMultiplier: 1.6,
    cities: ["Palembang", "Prabumulih", "Lubuklinggau"],
  },
  {
    name: "Kepulauan Riau",
    zoneMultiplier: 1.7,
    cities: ["Batam", "Tanjungpinang"],
  },
  {
    name: "Kalimantan Timur",
    zoneMultiplier: 1.75,
    cities: ["Balikpapan", "Samarinda", "Bontang"],
  },
  {
    name: "Sulawesi Selatan",
    zoneMultiplier: 1.75,
    cities: ["Makassar", "Gowa", "Parepare"],
  },
];

export const COURIER_OPTIONS: CourierOption[] = [
  {
    code: "jne_reg",
    name: "JNE Express",
    service: "REG (Reguler)",
    etaText: "2–3 hari kerja",
    baseCost: 8,
  },
  {
    code: "jne_yes",
    name: "JNE Express",
    service: "YES (Yakin Esok Sampai)",
    etaText: "1 hari kerja",
    baseCost: 14,
  },
  {
    code: "sicepat_reg",
    name: "SiCepat",
    service: "REG (Layanan Reguler)",
    etaText: "2–3 hari kerja",
    baseCost: 7,
  },
  {
    code: "sicepat_best",
    name: "SiCepat",
    service: "BEST (Besok Sampai Tujuan)",
    etaText: "1 hari kerja",
    baseCost: 13,
  },
  {
    code: "jnt_ez",
    name: "J&T Express",
    service: "EZ (Ekonomi Kilat)",
    etaText: "2–4 hari kerja",
    baseCost: 7,
  },
  {
    code: "instant_sameday",
    name: "GoSend / GrabExpress",
    service: "Same Day Courier",
    etaText: "Tiba hari ini (3–6 jam)",
    baseCost: 12,
    jabodetabekOnly: true,
  },
];

export const PAYMENT_CHANNELS: Array<{
  category: PaymentCategory;
  categoryLabel: string;
  channels: Array<{ id: PaymentChannel; label: string; hint: string }>;
}> = [
  {
    category: "va",
    categoryLabel: "Virtual Account (Cek Otomatis)",
    channels: [
      { id: "bca_va", label: "BCA Virtual Account", hint: "Verifikasi instan" },
      { id: "mandiri_va", label: "Mandiri Virtual Account", hint: "Livin' by Mandiri" },
      { id: "bni_va", label: "BNI Virtual Account", hint: "Transfer antar bank / mobile" },
      { id: "bri_va", label: "BRI Virtual Account", hint: "BRImo & ATM" },
    ],
  },
  {
    category: "ewallet",
    categoryLabel: "QRIS & E-Wallet",
    channels: [
      { id: "qris", label: "QRIS (Semua Bank & Dompet Digital)", hint: "Scan instan" },
      { id: "gopay", label: "GoPay", hint: "Direct app approval" },
      { id: "ovo", label: "OVO", hint: "Push notification" },
      { id: "dana", label: "DANA", hint: "Saldo instan" },
    ],
  },
  {
    category: "card",
    categoryLabel: "Kartu Kredit / Debit",
    channels: [
      { id: "card_visa_mc", label: "Visa / Mastercard / JCB", hint: "3D Secure" },
    ],
  },
  {
    category: "cod",
    categoryLabel: "Bayar di Tempat (COD)",
    channels: [
      { id: "cod", label: "Cash on Delivery", hint: "Bayar tunai / QR ke kurir" },
    ],
  },
];

export function isJabodetabek(province: string, city: string): boolean {
  if (province === "DKI Jakarta") return true;
  const jabodetabekCities = [
    "Bekasi",
    "Bogor",
    "Depok",
    "Tangerang Selatan",
    "Kota Tangerang",
    "Kabupaten Tangerang",
  ];
  return jabodetabekCities.includes(city);
}

export function calculateCourierCost(
  courierCode: CourierOption["code"],
  provinceName: string,
  subtotalAfterDiscount: number,
): number {
  const courier =
    COURIER_OPTIONS.find((c) => c.code === courierCode) ?? COURIER_OPTIONS[0];
  const isFreeEligible =
    subtotalAfterDiscount >= 250 &&
    (courierCode === "jne_reg" ||
      courierCode === "sicepat_reg" ||
      courierCode === "jnt_ez");
  if (isFreeEligible) return 0;

  const prov = INDONESIA_PROVINCES.find((p) => p.name === provinceName);
  const mult = prov?.zoneMultiplier ?? 1.25;
  return Math.round(courier.baseCost * mult);
}

export const SHIPPING_STAGE_SEQUENCE: Array<{
  key: ShippingStageKey;
  shortLabel: string;
  title: string;
  descriptionTemplate: (city: string, courierName: string) => string;
  locationTemplate: (city: string) => string;
}> = [
  {
    key: "order_placed",
    shortLabel: "Pesanan Dibuat",
    title: "Pesanan Diterima Sistem",
    descriptionTemplate: () =>
      "Pesanan Anda telah masuk ke antrean Malega Atelier.",
    locationTemplate: () => "Malega Store Online",
  },
  {
    key: "payment_verified",
    shortLabel: "Terverifikasi",
    title: "Pembayaran Terkonfirmasi",
    descriptionTemplate: () =>
      "Pembayaran telah diverifikasi dan diteruskan ke tim fulfillment.",
    locationTemplate: () => "Malega Billing Gateway",
  },
  {
    key: "packing",
    shortLabel: "Dikemas",
    title: "Quality Control & Pengemasan",
    descriptionTemplate: () =>
      "Setiap potong pakaian di-steam, dicek jahitan, diberi hangtag, dan dikemas rapi.",
    locationTemplate: () => "Malega Atelier · Kemang, Jakarta Selatan",
  },
  {
    key: "picked_up",
    shortLabel: "Diserahkan Kurir",
    title: "Paket Diserahkan ke Kurir",
    descriptionTemplate: (_city, courierName) =>
      `Paket telah di-pick up oleh petugas ${courierName} dengan nomor resi resmi.`,
    locationTemplate: () => "Jakarta Selatan Drop Point",
  },
  {
    key: "in_transit",
    shortLabel: "Dalam Perjalanan",
    title: "Transit di Gudang Sortir",
    descriptionTemplate: (city) =>
      `Paket dalam perjalanan menuju hub sortir utama wilayah ${city}.`,
    locationTemplate: (city) => `Gateway Transit · ${city}`,
  },
  {
    key: "out_for_delivery",
    shortLabel: "Diantar Kurir",
    title: "Kurir Menuju Alamat Tujuan",
    descriptionTemplate: (_city, courierName) =>
      `Kurir ${courierName} sedang mengantar paket ke alamat penerima. Pastikan nomor HP aktif.`,
    locationTemplate: (city) => `Delivery Hub · ${city}`,
  },
  {
    key: "delivered",
    shortLabel: "Pesanan Tiba",
    title: "Pesanan Diterima",
    descriptionTemplate: () =>
      "Paket telah diserahkan dengan aman kepada penerima di alamat tujuan.",
    locationTemplate: (city) => city,
  },
];
