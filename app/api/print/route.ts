import { printOrderNumber } from "@/lib/print";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body?.orderNumber == null || body.orderNumber === "") {
      return NextResponse.json({ error: "orderNumber is required" }, { status: 400 });
    }

    const result = await printOrderNumber(String(body.orderNumber));

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 503 });
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
