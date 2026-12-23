import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { shouldUseSecureCookie } from "@/lib/auth";
import { getBookingByRef, getDb } from "@/lib/db";
import {
  DEMO_RECEIPT_COOKIE_NAME,
  encodeReceiptSnapshot,
  getReceiptFromRequest,
} from "@/lib/demo-receipt-cookie";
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

    const record =
      getBookingByRef(parsed.data.bookingRef) ||
      getReceiptFromRequest(req, parsed.data.bookingRef);
    const cookieFallback = !getBookingByRef(parsed.data.bookingRef);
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
    let updatedPayments = record.payments;
    if (!cookieFallback) {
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
      const fresh = getBookingByRef(record.booking.booking_ref);
      if (fresh) updatedPayments = fresh.payments;
    } else {
      updatedPayments = [
        {
          id: Date.now(),
          booking_id: record.booking.id,
          booking_ref: record.booking.booking_ref,
          provider: provider.providerKey,
          provider_order_id: orderId,
          provider_payment_id: null,
          currency: record.booking.selected_currency,
          amount: record.booking.display_total_amount,
          status: "INITIATED",
          idempotency_key: crypto.randomUUID(),
          raw_meta_json: JSON.stringify({ retry: true, demoPaymentMode: isDemoPaymentMode() }),
          verified_at: null,
          created_at: new Date().toISOString(),
        },
        ...record.payments,
      ];
    }

    const res = NextResponse.json({
      bookingRef: record.booking.booking_ref,
      orderId,
      provider,
      demoPaymentMode: isDemoPaymentMode(),
    });
    res.cookies.set(
      DEMO_RECEIPT_COOKIE_NAME,
      encodeReceiptSnapshot(
        { ...record.booking, payment_status: "PENDING" },
        updatedPayments
      ),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: shouldUseSecureCookie(req),
        path: "/",
        maxAge: 60 * 60 * 24,
      }
    );
    return res;
  } catch (err) {
    console.error("POST /api/payments/retry error:", err);
    return NextResponse.json({ error: "Unable to initiate payment retry." }, { status: 500 });
  }
}
