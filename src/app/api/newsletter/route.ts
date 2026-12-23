import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { newsletterSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const parsed = newsletterSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare(
      "INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)"
    ).run(parsed.data.email.toLowerCase());

    return NextResponse.json({
      subscribed: true,
      message: "You are subscribed to the SAMPLE TRAVEL demo dispatch.",
    });
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json({ error: "Subscription failed." }, { status: 500 });
  }
}
