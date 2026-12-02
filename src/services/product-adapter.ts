import type {
  ApiCatalogResponseDto,
  ApiProductDto,
  CatalogResponse,
  Product,
  ProductImageAsset,
  ProductVariant,
} from "@/types/product";

function mapImageAsset(raw: {
  url: string;
  width: number;
  height: number;
  body_width?: number;
}): ProductImageAsset {
  return {
    url: raw.url,
    width: raw.width,
    height: raw.height,
    bodyWidth: raw.body_width ?? raw.width,
  };
}

export function mapApiProductToDomain(dto: ApiProductDto): Product {
  const variants: ProductVariant[] = dto.skus.map((sku) => ({
    sku: sku.sku,
    size: sku.size,
    stockQty: sku.stock_qty,
    isAvailable: sku.stock_qty > 0,
    priceOverride: sku.price_override,
  }));

  return {
    id: dto.id,
    slug: dto.slug,
    indexNumber: dto.sort_order,
    name: dto.title,
    description: dto.description,
    price: dto.base_price,
    currency: dto.currency,
    colorName: dto.color_label,
    swatchHex: dto.color_hex,
    category: dto.category,
    specs: {
      fabric: dto.attributes.fabric,
      fit: dto.attributes.fit,
      care: dto.attributes.care,
    },
    images: {
      front: mapImageAsset(dto.media.front),
      back: mapImageAsset(dto.media.back),
      side: mapImageAsset(dto.media.side),
    },
    variants,
    hasAvailableStock: variants.some((v) => v.isAvailable),
  };
}

export function mapApiCatalogToDomain(
  dto: ApiCatalogResponseDto,
): CatalogResponse {
  return {
    items: dto.data.map(mapApiProductToDomain),
    total: dto.meta.total,
    page: dto.meta.page,
    pageSize: dto.meta.page_size,
  };
}
