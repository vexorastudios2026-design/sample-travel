import { NextRequest, NextResponse } from "next/server";
import { getBookingByRef } from "@/lib/db";
import { getReceiptFromRequest } from "@/lib/demo-receipt-cookie";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    const { ref } = await context.params;
    if (!/^ST-\d{4}-[A-Z0-9]{4,10}$/i.test(ref)) {
      return NextResponse.json({ error: "Invalid booking reference format." }, { status: 400 });
    }
    const result = getBookingByRef(ref) || getReceiptFromRequest(req, ref);
    if (!result) {
      return NextResponse.json({ error: "Booking reference not found." }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/bookings/[ref] error:", err);
    return NextResponse.json({ error: "Failed to load booking." }, { status: 500 });
  }
}
