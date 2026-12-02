import { NextRequest, NextResponse } from "next/server";
import { MOCK_CATALOG_DTOS } from "@/data/mock-catalog";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const product = MOCK_CATALOG_DTOS.find((item) => item.slug === slug);

  if (!product) {
    return NextResponse.json(
      { code: "PRODUCT_NOT_FOUND", message: `Product "${slug}" not found.` },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: product }, { status: 200 });
}
