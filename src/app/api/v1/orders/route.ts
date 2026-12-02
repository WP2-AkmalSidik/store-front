import { NextRequest, NextResponse } from "next/server";
import {
  createValidatedOrder,
  isValidIndonesianPhone,
  SAMPLE_DEMO_ORDER,
} from "@/lib/order-builder";
import type { CreateOrderRequest, OrderRecord } from "@/types/order";

// In-memory staging store seeded with sample order for immediate inspection
const globalForOrders = globalThis as unknown as {
  __malegaOrders?: Map<string, OrderRecord>;
};

export function getServerOrderStore(): Map<string, OrderRecord> {
  if (!globalForOrders.__malegaOrders) {
    globalForOrders.__malegaOrders = new Map<string, OrderRecord>([
      [SAMPLE_DEMO_ORDER.orderNumber, SAMPLE_DEMO_ORDER],
    ]);
  }
  return globalForOrders.__malegaOrders;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderRequest;

    if (!body?.address) {
      return NextResponse.json(
        { code: "INVALID_ADDRESS", message: "Alamat pengiriman wajib diisi." },
        { status: 400 },
      );
    }

    if (!body.address.recipientName?.trim()) {
      return NextResponse.json(
        { code: "INVALID_RECIPIENT", message: "Nama penerima wajib diisi." },
        { status: 400 },
      );
    }

    if (!isValidIndonesianPhone(body.address.phone ?? "")) {
      return NextResponse.json(
        {
          code: "INVALID_PHONE",
          message: "Nomor HP harus format Indonesia valid (08xx / +628xx).",
        },
        { status: 400 },
      );
    }

    if (!/^\d{5}$/.test(body.address.postalCode?.trim() ?? "")) {
      return NextResponse.json(
        {
          code: "INVALID_POSTAL_CODE",
          message: "Kode pos harus terdiri dari 5 digit angka.",
        },
        { status: 400 },
      );
    }

    const order = createValidatedOrder(body);
    getServerOrderStore().set(order.orderNumber, order);

    return NextResponse.json({ data: order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        code: "ORDER_CREATION_FAILED",
        message:
          err instanceof Error ? err.message : "Gagal memproses pesanan.",
      },
      { status: 400 },
    );
  }
}
