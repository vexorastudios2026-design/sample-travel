import { NextRequest, NextResponse } from "next/server";
import { listDestinations } from "@/lib/db";
import type { RegionType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const regionParam = searchParams.get("region");
    const region: RegionType | undefined =
      regionParam === "INDIA" || regionParam === "INTERNATIONAL" ? regionParam : undefined;
    const featured = searchParams.get("featured") === "true" ? true : undefined;

    const destinations = listDestinations({ region, featured });
    return NextResponse.json({ destinations });
  } catch (err) {
    console.error("GET /api/destinations error:", err);
    return NextResponse.json({ error: "Failed to load destinations." }, { status: 500 });
  }
}
