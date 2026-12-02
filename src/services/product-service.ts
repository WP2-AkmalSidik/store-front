import { apiFetch } from "@/services/api-client";
import {
  mapApiCatalogToDomain,
  mapApiProductToDomain,
} from "@/services/product-adapter";
import type {
  ApiCatalogResponseDto,
  ApiProductDto,
  CatalogQueryParams,
  CatalogResponse,
  Product,
} from "@/types/product";

export const productService = {
  async getCatalog(params: CatalogQueryParams = {}): Promise<CatalogResponse> {
    const searchParams = new URLSearchParams();
    if (params.category && params.category !== "all") {
      searchParams.set("category", params.category);
    }
    if (params.q?.trim()) {
      searchParams.set("q", params.q.trim());
    }
    if (params.page) {
      searchParams.set("page", String(params.page));
    }
    if (params.pageSize) {
      searchParams.set("pageSize", String(params.pageSize));
    }

    const qs = searchParams.toString();
    const dto = await apiFetch<ApiCatalogResponseDto>(
      `/api/v1/products${qs ? `?${qs}` : ""}`,
    );
    return mapApiCatalogToDomain(dto);
  },

  async getProductBySlug(slug: string): Promise<Product> {
    const dto = await apiFetch<{ data: ApiProductDto }>(
      `/api/v1/products/${encodeURIComponent(slug)}`,
    );
    return mapApiProductToDomain(dto.data);
  },
};
