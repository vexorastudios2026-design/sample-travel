import { NextRequest, NextResponse } from "next/server";
import { getPackageBySlug } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const pkg = getPackageBySlug(slug);
    if (!pkg) {
      return NextResponse.json({ error: "Travel package not found." }, { status: 404 });
    }
    return NextResponse.json({ package: pkg });
  } catch (err) {
    console.error("GET /api/packages/[slug] error:", err);
    return NextResponse.json({ error: "Failed to load package details." }, { status: 500 });
  }
}
