import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getDb, getPackageById } from "@/lib/db";
import { isSafeImageUrl } from "@/lib/utils";
import { packageInputSchema } from "@/lib/validation";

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
  const packageId = Number(id);
  if (!Number.isInteger(packageId) || packageId <= 0) {
    return NextResponse.json({ error: "Invalid package ID." }, { status: 400 });
  }

  const existing = getPackageById(packageId);
  if (!existing) {
    return NextResponse.json({ error: "Package not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = packageInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid package update.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safeGallery = d.gallery.filter(isSafeImageUrl);
    if (safeGallery.length === 0) {
      return NextResponse.json({ error: "Provide at least one valid image path or URL." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `UPDATE packages SET
        destination_id = ?,
        title = ?,
        short_description = ?,
        full_description = ?,
        duration_days = ?,
        duration_nights = ?,
        duration_label = ?,
        base_currency = ?,
        adult_price_base = ?,
        child_price_base = ?,
        single_room_supplement_base = ?,
        hotel_name = ?,
        hotel_category = ?,
        hotel_description = ?,
        transport_mode = ?,
        transport_description = ?,
        inclusions_json = ?,
        exclusions_json = ?,
        available_dates_json = ?,
        gallery_json = ?,
        max_guests_per_room = ?,
        category_tags_json = ?,
        is_featured = ?,
        is_popular = ?,
        is_available = ?,
        seats_available = ?,
        updated_at = datetime('now')
      WHERE id = ?`
    ).run(
      d.destinationId,
      d.title,
      d.shortDescription,
      d.fullDescription,
      d.durationDays,
      d.durationNights,
      `${d.durationDays} Days / ${d.durationNights} Nights`,
      d.baseCurrency,
      d.adultPriceBase,
      d.childPriceBase,
      d.singleRoomSupplementBase,
      d.hotelName,
      d.hotelCategory,
      d.hotelDescription || "",
      d.transportMode,
      d.transportDescription || "",
      JSON.stringify(d.inclusions),
      JSON.stringify(d.exclusions),
      JSON.stringify(d.availableDates),
      JSON.stringify(safeGallery),
      d.maxGuestsPerRoom,
      JSON.stringify(d.categoryTags),
      d.isFeatured ? 1 : 0,
      d.isPopular ? 1 : 0,
      d.isAvailable ? 1 : 0,
      d.seatsAvailable,
      packageId
    );

    return NextResponse.json({ package: getPackageById(packageId) });
  } catch (err) {
    console.error("PATCH /api/admin/packages/[id] error:", err);
    return NextResponse.json({ error: "Could not update package." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const packageId = Number(id);
  if (!Number.isInteger(packageId) || packageId <= 0) {
    return NextResponse.json({ error: "Invalid package ID." }, { status: 400 });
  }

  const db = getDb();
  const bookingCount = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE package_id = ?")
    .get(packageId) as { count: number };

  if (bookingCount.count > 0) {
    // Archive safely instead of breaking historical booking foreign keys
    db.prepare("UPDATE packages SET is_available = 0, updated_at = datetime('now') WHERE id = ?").run(
      packageId
    );
    return NextResponse.json({
      archived: true,
      message:
        "Package has existing bookings, so it was marked unavailable (archived) to preserve booking history.",
    });
  }

  const res = db.prepare("DELETE FROM packages WHERE id = ?").run(packageId);
  if (res.changes === 0) {
    return NextResponse.json({ error: "Package not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
