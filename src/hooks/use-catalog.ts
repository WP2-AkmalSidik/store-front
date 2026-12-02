"use client";

import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services/product-service";
import type { CatalogQueryParams } from "@/types/product";

export const catalogKeys = {
  all: ["catalog"] as const,
  list: (params: CatalogQueryParams) => [...catalogKeys.all, "list", params] as const,
  detail: (slug: string) => [...catalogKeys.all, "detail", slug] as const,
};

export function useCatalogQuery(params: CatalogQueryParams = {}) {
  return useQuery({
    queryKey: catalogKeys.list(params),
    queryFn: () => productService.getCatalog(params),
  });
}

export function useProductQuery(slug: string | null) {
  return useQuery({
    queryKey: catalogKeys.detail(slug ?? ""),
    queryFn: () => productService.getProductBySlug(slug!),
    enabled: Boolean(slug),
  });
}
