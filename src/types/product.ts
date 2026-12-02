export type SizeCode = "XS" | "S" | "M" | "L" | "XL";

export const STANDARD_SIZES: readonly SizeCode[] = ["XS", "S", "M", "L", "XL"];

export interface ProductImageAsset {
  url: string;
  width: number;
  height: number;
  /** Width of the garment body excluding hanger/margins, used by desktop rail physics. */
  bodyWidth: number;
}

export interface ProductVariant {
  sku: string;
  size: SizeCode;
  stockQty: number;
  isAvailable: boolean;
  priceOverride?: number;
}

export interface ProductColorOption {
  colorId: string;
  colorName: string;
  swatchHex: string;
  images: {
    front: ProductImageAsset;
    back: ProductImageAsset;
    side: ProductImageAsset;
  };
  variants: ProductVariant[];
  hasAvailableStock: boolean;
}

export interface Product {
  id: string;
  slug: string;
  indexNumber: number;
  name: string;
  description: string;
  price: number;
  currency: "USD" | "IDR";
  colorName: string;
  swatchHex: string;
  category: "tees" | "shirts" | "knitwear" | "fleece";
  specs: {
    fabric: string;
    fit: string;
    care: string;
  };
  images: {
    front: ProductImageAsset;
    back: ProductImageAsset;
    side: ProductImageAsset;
  };
  variants: ProductVariant[];
  colors: ProductColorOption[];
  hasAvailableStock: boolean;
}

export interface CatalogResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CatalogQueryParams {
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface ApiMediaSetDto {
  front: { url: string; width: number; height: number; body_width?: number };
  back: { url: string; width: number; height: number; body_width?: number };
  side: { url: string; width: number; height: number; body_width?: number };
}

export interface ApiSkuDto {
  sku: string;
  size: SizeCode;
  stock_qty: number;
  price_override?: number;
}

export interface ApiColorOptionDto {
  color_id: string;
  color_label: string;
  color_hex: string;
  media: ApiMediaSetDto;
  skus: ApiSkuDto[];
}

/**
 * Raw DTO shape expected from Malega Store backend / CMS API.
 * Mapped to `Product` via `product-adapter.ts`.
 */
export interface ApiProductDto {
  id: string;
  slug: string;
  sort_order: number;
  title: string;
  description: string;
  base_price: number;
  currency: "USD" | "IDR";
  color_label: string;
  color_hex: string;
  category: "tees" | "shirts" | "knitwear" | "fleece";
  attributes: {
    fabric: string;
    fit: string;
    care: string;
  };
  media: ApiMediaSetDto;
  skus: ApiSkuDto[];
  color_options?: ApiColorOptionDto[];
}

export interface ApiCatalogResponseDto {
  data: ApiProductDto[];
  meta: {
    total: number;
    page: number;
    page_size: number;
  };
}
