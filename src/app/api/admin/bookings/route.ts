import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { listBookings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const bookings = listBookings({
    search: sp.get("search") || undefined,
    bookingStatus: sp.get("bookingStatus") || undefined,
    paymentStatus: sp.get("paymentStatus") || undefined,
    currency: sp.get("currency") || undefined,
  });

  return NextResponse.json({ bookings });
}
