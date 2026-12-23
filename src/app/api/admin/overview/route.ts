import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getDashboardStats, listBookings, listDestinations, listEnquiries, listPackages } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    admin,
    stats: getDashboardStats(),
    bookings: listBookings(),
    packages: listPackages({ includeUnavailable: true }),
    destinations: listDestinations(),
    enquiries: listEnquiries(),
  });
}
