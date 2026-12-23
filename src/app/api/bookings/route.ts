import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { calculateBookingPrice, getMinimumRooms } from "@/lib/currency";
import { getBookingByRef, getDb, getPackageById } from "@/lib/db";
import {
  DEMO_RECEIPT_COOKIE_NAME,
  encodeReceiptSnapshot,
} from "@/lib/demo-receipt-cookie";
import { shouldUseSecureCookie } from "@/lib/auth";
import {
  generateOrderId,
  getPaymentProviderForCurrency,
  isDemoPaymentMode,
} from "@/lib/payment";
import { generateBookingRef } from "@/lib/utils";
import { createBookingSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your booking details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const pkg = getPackageById(input.packageId);
    if (!pkg || !pkg.is_available) {
      return NextResponse.json(
        { error: "Selected package is no longer available for booking." },
        { status: 404 }
      );
    }

    const totalGuests = input.adults + input.children;
    if (pkg.seats_available > 0 && totalGuests > pkg.seats_available) {
      return NextResponse.json(
        { error: `Only ${pkg.seats_available} seats currently remain on this demo departure.` },
        { status: 409 }
      );
    }

    const minRooms = getMinimumRooms(input.adults, pkg.max_guests_per_room);
    if (input.rooms < minRooms) {
      return NextResponse.json(
        { error: `Minimum ${minRooms} room(s) required for ${input.adults} adults.` },
        { status: 400 }
      );
    }

    // Authoritative server-side price calculation (never trusts browser totals)
    const pricing = calculateBookingPrice({
      baseCurrency: pkg.base_currency,
      adultPriceBase: pkg.adult_price_base,
      childPriceBase: pkg.child_price_base,
      singleRoomSupplementBase: pkg.single_room_supplement_base,
      adults: input.adults,
      children: input.children,
      rooms: input.rooms,
      selectedCurrency: input.selectedCurrency,
    });

    const bookingRef = generateBookingRef();
    const provider = getPaymentProviderForCurrency(input.selectedCurrency);
    const orderId = generateOrderId(input.selectedCurrency);
    const idempotencyKey = crypto.randomUUID();
    const paymentMode = isDemoPaymentMode() ? "DEMO_SANDBOX" : "LIVE_GATEWAY";

    const db = getDb();
    db.exec("BEGIN");
    try {
      const insertBooking = db.prepare(`
        INSERT INTO bookings (
          booking_ref, package_id, travel_date, adults, children, rooms,
          full_name, email, phone, whatsapp, special_requirements,
          base_currency, base_total_amount, selected_currency, exchange_rate_used,
          display_total_amount, adult_unit_display, child_unit_display, room_supplement_display,
          booking_status, payment_status, payment_mode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', 'PENDING', ?)
      `);

      const info = insertBooking.run(
        bookingRef,
        pkg.id,
        input.travelDate,
        input.adults,
        input.children,
        input.rooms,
        input.fullName,
        input.email,
        input.phone,
        input.whatsapp,
        input.specialRequirements || "",
        pricing.baseCurrency,
        pricing.totalBase,
        pricing.selectedCurrency,
        pricing.exchangeRateUsed,
        pricing.totalDisplay,
        pricing.adultUnitDisplay,
        pricing.childUnitDisplay,
        pricing.roomSupplementDisplay,
        paymentMode
      );

      const bookingId = Number(info.lastInsertRowid);

      db.prepare(`
        INSERT INTO payments (
          booking_id, booking_ref, provider, provider_order_id,
          currency, amount, status, idempotency_key, raw_meta_json
        ) VALUES (?, ?, ?, ?, ?, ?, 'INITIATED', ?, ?)
      `).run(
        bookingId,
        bookingRef,
        provider.providerKey,
        orderId,
        input.selectedCurrency,
        pricing.totalDisplay,
        idempotencyKey,
        JSON.stringify({
          demoMode: isDemoPaymentMode(),
          baseCurrency: pricing.baseCurrency,
          baseTotalAmount: pricing.totalBase,
          exchangeRateUsed: pricing.exchangeRateUsed,
        })
      );

      db.exec("COMMIT");

      const saved = getBookingByRef(bookingRef);
      const res = NextResponse.json(
        {
          bookingRef,
          orderId,
          provider,
          demoPaymentMode: isDemoPaymentMode(),
          pricing,
        },
        { status: 201 }
      );
      if (saved) {
        res.cookies.set(
          DEMO_RECEIPT_COOKIE_NAME,
          encodeReceiptSnapshot(saved.booking, saved.payments),
          {
            httpOnly: true,
            sameSite: "lax",
            secure: shouldUseSecureCookie(req),
            path: "/",
            maxAge: 60 * 60 * 24,
          }
        );
      }
      return res;
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return NextResponse.json({ error: "Unable to create booking right now." }, { status: 500 });
  }
}
