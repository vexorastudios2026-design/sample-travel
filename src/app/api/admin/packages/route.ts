import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getDb, getPackageById, listPackages } from "@/lib/db";
import { isSafeImageUrl, slugify } from "@/lib/utils";
import { packageInputSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ packages: listPackages({ includeUnavailable: true }) });
}

export async function POST(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const parsed = packageInputSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid package fields.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safeGallery = d.gallery.filter(isSafeImageUrl);
    if (safeGallery.length === 0) {
      return NextResponse.json({ error: "Provide at least one valid image path or URL." }, { status: 400 });
    }

    const baseSlug = slugify(d.slug || d.title);
    const db = getDb();
    let finalSlug = baseSlug || `package-${Date.now()}`;
    const existing = db.prepare("SELECT id FROM packages WHERE slug = ?").get(finalSlug);
    if (existing) {
      finalSlug = `${finalSlug}-${Math.floor(Math.random() * 900 + 100)}`;
    }

    const durationLabel = `${d.durationDays} Days / ${d.durationNights} Nights`;
    const defaultItinerary = Array.from({ length: d.durationDays }, (_, idx) => ({
      day: idx + 1,
      title: idx === 0 ? "Arrival & Check-in" : idx === d.durationDays - 1 ? "Departure" : `Curated Exploration Day ${idx + 1}`,
      summary: "Sample itinerary day — update full description from your operations CMS before launch.",
    }));

    const info = db
      .prepare(
        `INSERT INTO packages (
          slug, destination_id, title, short_description, full_description,
          duration_days, duration_nights, duration_label, base_currency,
          adult_price_base, child_price_base, single_room_supplement_base,
          hotel_name, hotel_category, hotel_description,
          transport_mode, transport_description,
          inclusions_json, exclusions_json, itinerary_json, available_dates_json, gallery_json,
          max_guests_per_room, category_tags_json, is_featured, is_popular, is_available, seats_available
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        finalSlug,
        d.destinationId,
        d.title,
        d.shortDescription,
        d.fullDescription,
        d.durationDays,
        d.durationNights,
        durationLabel,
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
        JSON.stringify(defaultItinerary),
        JSON.stringify(d.availableDates),
        JSON.stringify(safeGallery),
        d.maxGuestsPerRoom,
        JSON.stringify(d.categoryTags),
        d.isFeatured ? 1 : 0,
        d.isPopular ? 1 : 0,
        d.isAvailable ? 1 : 0,
        d.seatsAvailable
      );

    return NextResponse.json({ package: getPackageById(Number(info.lastInsertRowid)) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/packages error:", err);
    return NextResponse.json({ error: "Could not create travel package." }, { status: 500 });
  }
}
