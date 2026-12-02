import { NextRequest, NextResponse } from "next/server";
import { MOCK_CATALOG_DTOS } from "@/data/mock-catalog";
import type { ApiCatalogResponseDto } from "@/types/product";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category")?.toLowerCase();
  const query = searchParams.get("q")?.trim().toLowerCase();
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  const pageSize = Math.min(
    50,
    Math.max(1, Number(searchParams.get("pageSize") ?? 20) || 20),
  );

  let filtered = MOCK_CATALOG_DTOS;

  if (category && category !== "all") {
    filtered = filtered.filter((item) => item.category === category);
  }

  if (query) {
    filtered = filtered.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.color_label.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query),
    );
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const paged = filtered.slice(start, start + pageSize);

  const payload: ApiCatalogResponseDto = {
    data: paged,
    meta: {
      total,
      page,
      page_size: pageSize,
    },
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
