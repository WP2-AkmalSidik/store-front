import { NextRequest, NextResponse } from "next/server";
import { getServerOrderStore } from "@/app/api/v1/orders/route";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await context.params;
  const order = getServerOrderStore().get(orderNumber.toUpperCase());

  if (!order) {
    return NextResponse.json(
      {
        code: "ORDER_NOT_FOUND",
        message: `Pesanan ${orderNumber} tidak ditemukan.`,
      },
      { status: 404 },
    );
  }

  return NextResponse.json(
    { data: order },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
