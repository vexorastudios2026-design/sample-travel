import { NextRequest, NextResponse } from "next/server";
import { listPackages } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const packages = listPackages({
      region: sp.get("region") || undefined,
      destination: sp.get("destination") || undefined,
      search: sp.get("search") || undefined,
      category: sp.get("category") || undefined,
      featured: sp.get("featured") === "true" ? true : undefined,
      popular: sp.get("popular") === "true" ? true : undefined,
    });
    return NextResponse.json({ packages });
  } catch (err) {
    console.error("GET /api/packages error:", err);
    return NextResponse.json({ error: "Failed to load travel packages." }, { status: 500 });
  }
}
