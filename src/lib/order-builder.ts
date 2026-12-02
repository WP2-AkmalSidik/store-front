import {
  SHIPPING_STAGE_SEQUENCE,
  calculateCourierCost,
  COURIER_OPTIONS,
  PAYMENT_CHANNELS,
} from "@/data/indonesia-shipping";
import { MOCK_CATALOG_DTOS } from "@/data/mock-catalog";
import { mapApiProductToDomain } from "@/services/product-adapter";
import type {
  CreateOrderRequest,
  OrderRecord,
  ShippingStageKey,
  TrackingHistoryEvent,
} from "@/types/order";

export const INSURANCE_FEE = 3;
export const GIFT_BOX_FEE = 5;

const COURIER_PREFIX: Record<string, string> = {
  jne_reg: "JNE",
  jne_yes: "JNE",
  sicepat_reg: "SCP",
  sicepat_best: "SCP",
  jnt_ez: "JNT",
  instant_sameday: "GRAB",
};

export function buildTimelineUpTo(
  targetStage: ShippingStageKey,
  baseDateIso: string,
  city: string,
  courierName: string,
): TrackingHistoryEvent[] {
  const targetIdx = SHIPPING_STAGE_SEQUENCE.findIndex(
    (s) => s.key === targetStage,
  );
  const effectiveIdx = targetIdx === -1 ? 0 : targetIdx;
  const baseMs = new Date(baseDateIso).getTime();

  return SHIPPING_STAGE_SEQUENCE.map((step, index) => {
    const completed = index <= effectiveIdx;
    // Stagger realistic hub timestamps every ~4.5 hours for demo clarity
    const eventTime = new Date(baseMs + index * 4.5 * 60 * 60 * 1000).toISOString();
    return {
      stage: step.key,
      title: step.title,
      description: step.descriptionTemplate(city, courierName),
      location: step.locationTemplate(city),
      timestampIso: completed ? eventTime : "",
      completed,
    };
  });
}

export function normalizeIndonesianPhone(raw: string): string {
  return raw.replace(/[\s-]/g, "").trim();
}

export function isValidIndonesianPhone(raw: string): boolean {
  const cleaned = normalizeIndonesianPhone(raw);
  return /^(\+62|62|0)8[1-9][0-9]{7,11}$/.test(cleaned);
}

export function createValidatedOrder(payload: CreateOrderRequest): OrderRecord {
  const catalog = MOCK_CATALOG_DTOS.map(mapApiProductToDomain);
  const verifiedItems = payload.items.map((reqItem) => {
    const prod = catalog.find((p) => p.id === reqItem.productId);
    if (!prod) {
      throw new Error(`Product ${reqItem.name} no longer exists.`);
    }
    const color =
      prod.colors.find((c) =>
        c.variants.some((v) => v.sku === reqItem.sku),
      ) ?? prod.colors[0];
    const variant = color.variants.find((v) => v.sku === reqItem.sku);
    if (!variant || !variant.isAvailable) {
      throw new Error(
        `${prod.name} (${color.colorName}, ${reqItem.size}) is out of stock.`,
      );
    }
    return {
      productId: prod.id,
      slug: prod.slug,
      sku: variant.sku,
      name: prod.name,
      colorName: color.colorName,
      size: variant.size,
      unitPrice: variant.priceOverride ?? prod.price,
      imageUrl: color.images.front.url,
      quantity: Math.max(1, Math.min(variant.stockQty, Math.floor(reqItem.quantity))),
    };
  });

  if (verifiedItems.length === 0) {
    throw new Error("Bag cannot be empty.");
  }

  const subtotal = verifiedItems.reduce(
    (sum, it) => sum + it.unitPrice * it.quantity,
    0,
  );
  const promoUpper = payload.promoCode?.trim().toUpperCase() || null;
  const discount = promoUpper === "MALEGA10" ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);

  const courier =
    COURIER_OPTIONS.find((c) => c.code === payload.courierCode) ??
    COURIER_OPTIONS[0];
  const shippingCost = calculateCourierCost(
    courier.code,
    payload.address.province,
    afterDiscount,
  );
  const insuranceCost = payload.useInsurance ? INSURANCE_FEE : 0;
  const giftBoxCost = payload.useGiftBox ? GIFT_BOX_FEE : 0;
  const total = afterDiscount + shippingCost + insuranceCost + giftBoxCost;

  const channelGroup = PAYMENT_CHANNELS.find(
    (g) => g.category === payload.paymentCategory,
  );
  const channelObj = channelGroup?.channels.find(
    (c) => c.id === payload.paymentChannel,
  );

  const nowIso = new Date().toISOString();
  const randNum = Math.floor(100000 + Math.random() * 900000);
  const orderNumber = `MLG-${randNum}`;
  const prefix = COURIER_PREFIX[courier.code] ?? "MLG";
  const trackingNumber = `${prefix}-MLG-${Math.floor(1000000 + Math.random() * 8999999)}`;

  const initialStage: ShippingStageKey =
    payload.paymentCategory === "cod" ? "packing" : "payment_verified";

  return {
    orderNumber,
    trackingNumber,
    createdAtIso: nowIso,
    estimatedArrivalText: courier.etaText,
    currentStage: initialStage,
    address: {
      ...payload.address,
      phone: normalizeIndonesianPhone(payload.address.phone),
    },
    courier: {
      code: courier.code,
      name: courier.name,
      service: courier.service,
      etaText: courier.etaText,
    },
    payment: {
      category: payload.paymentCategory,
      channel: payload.paymentChannel,
      channelLabel: channelObj?.label ?? payload.paymentChannel,
      status: payload.paymentCategory === "cod" ? "awaiting_cod" : "paid",
    },
    items: verifiedItems,
    pricing: {
      subtotal,
      discount,
      promoCode: discount > 0 ? promoUpper : null,
      shippingCost,
      insuranceCost,
      giftBoxCost,
      total,
    },
    timeline: buildTimelineUpTo(
      initialStage,
      nowIso,
      payload.address.city,
      courier.name,
    ),
  };
}

export const SAMPLE_DEMO_ORDER: OrderRecord = {
  orderNumber: "MLG-260801",
  trackingNumber: "SCP-MLG-8841209",
  createdAtIso: "2026-12-01T09:15:00.000Z",
  estimatedArrivalText: "1 hari kerja",
  currentStage: "in_transit",
  address: {
    recipientName: "Raka Pratama",
    email: "raka.pratama@example.co.id",
    phone: "081234567890",
    label: "Rumah",
    province: "DKI Jakarta",
    city: "Jakarta Selatan",
    district: "Kebayoran Baru",
    subDistrict: "Senopati",
    postalCode: "12190",
    streetAddress: "Jl. Senopati Raya No. 48, RT 04/RW 02",
    courierNote: "Gerbang kayu hitam, titip ke pos satpam jika belum di rumah.",
  },
  courier: {
    code: "sicepat_best",
    name: "SiCepat",
    service: "BEST (Besok Sampai Tujuan)",
    etaText: "1 hari kerja",
  },
  payment: {
    category: "va",
    channel: "bca_va",
    channelLabel: "BCA Virtual Account",
    status: "paid",
  },
  items: [
    {
      productId: "prod_01",
      slug: "heavyweight-tee-ecru",
      sku: "MLG-HVY-ESP-M",
      name: "Heavyweight Tee",
      colorName: "Espresso",
      size: "M",
      unitPrice: 85,
      imageUrl: "/images/front-1-espresso.webp",
      quantity: 1,
    },
    {
      productId: "prod_03",
      slug: "oxford-shirt-sky",
      sku: "MLG-OXF-SKY-L",
      name: "Oxford Shirt",
      colorName: "Sky",
      size: "L",
      unitPrice: 180,
      imageUrl: "/images/front-3.webp",
      quantity: 1,
    },
  ],
  pricing: {
    subtotal: 265,
    discount: 0,
    promoCode: null,
    shippingCost: 13,
    insuranceCost: 3,
    giftBoxCost: 0,
    total: 281,
  },
  timeline: buildTimelineUpTo(
    "in_transit",
    "2026-12-01T09:15:00.000Z",
    "Jakarta Selatan",
    "SiCepat",
  ),
};
