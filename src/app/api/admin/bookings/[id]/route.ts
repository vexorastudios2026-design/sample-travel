import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { updateBookingSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
  }

  const parsed = updateBookingSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking update payload." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT id FROM bookings WHERE id = ?").get(bookingId);
  if (!existing) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const updates: string[] = [];
  const params: (string | number)[] = [];

  if (parsed.data.bookingStatus !== undefined) {
    updates.push("booking_status = ?");
    params.push(parsed.data.bookingStatus);
  }
  if (parsed.data.paymentStatus !== undefined) {
    updates.push("payment_status = ?");
    params.push(parsed.data.paymentStatus);
  }
  if (parsed.data.adminNotes !== undefined) {
    updates.push("admin_notes = ?");
    params.push(parsed.data.adminNotes);
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: "No fields provided to update." }, { status: 400 });
  }

  updates.push("updated_at = datetime('now')");
  params.push(bookingId);

  db.prepare(`UPDATE bookings SET ${updates.join(", ")} WHERE id = ?`).run(...params);

  const updated = db
    .prepare(
      `SELECT b.*, p.title AS package_title, p.slug AS package_slug, d.name AS destination_name
       FROM bookings b
       JOIN packages p ON p.id = b.package_id
       JOIN destinations d ON d.id = p.destination_id
       WHERE b.id = ?`
    )
    .get(bookingId);

  return NextResponse.json({ booking: updated });
}
