import type { CartItem } from "@/stores/cart-store";

export type AddressLabel = "Rumah" | "Kantor" | "Apartemen" | "Lainnya";

export interface IndonesianShippingAddress {
  recipientName: string;
  email: string;
  phone: string;
  label: AddressLabel;
  province: string;
  city: string;
  district: string; // Kecamatan
  subDistrict: string; // Kelurahan / Desa
  postalCode: string; // 5 digits
  streetAddress: string; // Jalan, No. Rumah, RT/RW
  courierNote?: string;
}

export type CourierCode =
  | "jne_reg"
  | "jne_yes"
  | "sicepat_reg"
  | "sicepat_best"
  | "jnt_ez"
  | "instant_sameday";

export interface CourierOption {
  code: CourierCode;
  name: string;
  service: string;
  etaText: string;
  baseCost: number;
  jabodetabekOnly?: boolean;
}

export type PaymentCategory = "va" | "ewallet" | "card" | "cod";

export type PaymentChannel =
  | "bca_va"
  | "mandiri_va"
  | "bni_va"
  | "bri_va"
  | "qris"
  | "gopay"
  | "ovo"
  | "dana"
  | "card_visa_mc"
  | "cod";

export type ShippingStageKey =
  | "order_placed"
  | "payment_verified"
  | "packing"
  | "picked_up"
  | "in_transit"
  | "out_for_delivery"
  | "delivered";

export interface TrackingHistoryEvent {
  stage: ShippingStageKey;
  title: string;
  description: string;
  location: string;
  timestampIso: string;
  completed: boolean;
}

export interface OrderPricing {
  subtotal: number;
  discount: number;
  promoCode?: string | null;
  shippingCost: number;
  insuranceCost: number;
  giftBoxCost: number;
  total: number;
}

export interface OrderRecord {
  orderNumber: string;
  trackingNumber: string;
  createdAtIso: string;
  estimatedArrivalText: string;
  currentStage: ShippingStageKey;
  address: IndonesianShippingAddress;
  courier: {
    code: CourierCode;
    name: string;
    service: string;
    etaText: string;
  };
  payment: {
    category: PaymentCategory;
    channel: PaymentChannel;
    channelLabel: string;
    status: "paid" | "awaiting_cod";
  };
  items: CartItem[];
  pricing: OrderPricing;
  timeline: TrackingHistoryEvent[];
}

export interface CreateOrderRequest {
  address: IndonesianShippingAddress;
  courierCode: CourierCode;
  paymentCategory: PaymentCategory;
  paymentChannel: PaymentChannel;
  promoCode?: string | null;
  useInsurance: boolean;
  useGiftBox: boolean;
  items: CartItem[];
}
