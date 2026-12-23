import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBookingByRef, getDb } from "@/lib/db";
import {
  generateOrderId,
  getPaymentProviderForCurrency,
  isDemoPaymentMode,
} from "@/lib/payment";

export const dynamic = "force-dynamic";

const retrySchema = z.object({
  bookingRef: z.string().trim().min(5).max(40),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = retrySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid booking reference." }, { status: 400 });
    }

    const record = getBookingByRef(parsed.data.bookingRef);
    if (!record) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (record.booking.payment_status === "VERIFIED_DEMO") {
      return NextResponse.json(
        { error: "This booking already has a verified demo payment." },
        { status: 409 }
      );
    }

    const provider = getPaymentProviderForCurrency(record.booking.selected_currency);
    const orderId = generateOrderId(record.booking.selected_currency);
    const db = getDb();
    db.prepare(`
      INSERT INTO payments (
        booking_id, booking_ref, provider, provider_order_id,
        currency, amount, status, idempotency_key, raw_meta_json
      ) VALUES (?, ?, ?, ?, ?, ?, 'INITIATED', ?, ?)
    `).run(
      record.booking.id,
      record.booking.booking_ref,
      provider.providerKey,
      orderId,
      record.booking.selected_currency,
      record.booking.display_total_amount,
      crypto.randomUUID(),
      JSON.stringify({ retry: true, demoPaymentMode: isDemoPaymentMode() })
    );

    db.prepare(
      "UPDATE bookings SET payment_status = 'PENDING', updated_at = datetime('now') WHERE id = ?"
    ).run(record.booking.id);

    return NextResponse.json({
      bookingRef: record.booking.booking_ref,
      orderId,
      provider,
      demoPaymentMode: isDemoPaymentMode(),
    });
  } catch (err) {
    console.error("POST /api/payments/retry error:", err);
    return NextResponse.json({ error: "Unable to initiate payment retry." }, { status: 500 });
  }
}
