import type {
  ApiCatalogResponseDto,
  ApiColorOptionDto,
  ApiProductDto,
  CatalogResponse,
  Product,
  ProductColorOption,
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

function mapColorOption(opt: ApiColorOptionDto): ProductColorOption {
  const variants: ProductVariant[] = opt.skus.map((sku) => ({
    sku: sku.sku,
    size: sku.size,
    stockQty: sku.stock_qty,
    isAvailable: sku.stock_qty > 0,
    priceOverride: sku.price_override,
  }));

  return {
    colorId: opt.color_id,
    colorName: opt.color_label,
    swatchHex: opt.color_hex,
    images: {
      front: mapImageAsset(opt.media.front),
      back: mapImageAsset(opt.media.back),
      side: mapImageAsset(opt.media.side),
    },
    variants,
    hasAvailableStock: variants.some((v) => v.isAvailable),
  };
}

export function mapApiProductToDomain(dto: ApiProductDto): Product {
  const rawColors: ApiColorOptionDto[] =
    dto.color_options && dto.color_options.length > 0
      ? dto.color_options
      : [
          {
            color_id: dto.color_label.toLowerCase().replace(/\s+/g, "-"),
            color_label: dto.color_label,
            color_hex: dto.color_hex,
            media: dto.media,
            skus: dto.skus,
          },
        ];

  const colors = rawColors.map(mapColorOption);
  const primary = colors[0];

  return {
    id: dto.id,
    slug: dto.slug,
    indexNumber: dto.sort_order,
    name: dto.title,
    description: dto.description,
    price: dto.base_price,
    currency: dto.currency,
    colorName: primary.colorName,
    swatchHex: primary.swatchHex,
    category: dto.category,
    specs: {
      fabric: dto.attributes.fabric,
      fit: dto.attributes.fit,
      care: dto.attributes.care,
    },
    images: primary.images,
    variants: primary.variants,
    colors,
    hasAvailableStock: colors.some((c) => c.hasAvailableStock),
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
