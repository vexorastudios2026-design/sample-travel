import { NextRequest, NextResponse } from "next/server";
import { getBookingByRef, getDb } from "@/lib/db";
import { shouldUseSecureCookie } from "@/lib/auth";
import {
  DEMO_RECEIPT_COOKIE_NAME,
  encodeReceiptSnapshot,
  getReceiptFromRequest,
} from "@/lib/demo-receipt-cookie";
import { dispatchBookingConfirmationEmail } from "@/lib/email";
import {
  generatePaymentReceiptId,
  isDemoPaymentMode,
  verifyHmacSignature,
} from "@/lib/payment";
import { verifyPaymentSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const { bookingRef, orderId, demoOutcome, providerPaymentId, providerSignature } = parsed.data;
    let record = getBookingByRef(bookingRef);
    const cookieFallback = !record ? getReceiptFromRequest(req, bookingRef) : null;
    if (!record && cookieFallback) {
      record = cookieFallback;
    }
    if (!record) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const payment = record.payments.find((p) => p.provider_order_id === orderId);
    if (!payment) {
      return NextResponse.json({ error: "Payment order not found for this booking." }, { status: 404 });
    }

    if (payment.status === "VERIFIED_DEMO") {
      return NextResponse.json({
        status: "VERIFIED_DEMO",
        bookingRef: record.booking.booking_ref,
        alreadyVerified: true,
        receiptId: payment.provider_payment_id,
      });
    }

    const db = getDb();

    if (isDemoPaymentMode()) {
      const outcome = demoOutcome || "FAILED";

      if (outcome === "SUCCESS") {
        const receiptId = generatePaymentReceiptId(payment.currency);
        const now = new Date().toISOString();
        if (!cookieFallback) {
          db.prepare(
            `UPDATE payments
             SET status = 'VERIFIED_DEMO',
                 provider_payment_id = ?,
                 verified_at = ?,
                 raw_meta_json = ?
             WHERE id = ?`
          ).run(
            receiptId,
            now,
            JSON.stringify({ demoOutcome: "SUCCESS", realCharge: false, verifiedAt: now }),
            payment.id
          );
          db.prepare(
            `UPDATE bookings
             SET booking_status = 'CONFIRMED',
                 payment_status = 'VERIFIED_DEMO',
                 updated_at = datetime('now')
             WHERE id = ?`
          ).run(record.booking.id);
        }

        const updated = cookieFallback
          ? {
              booking: {
                ...record.booking,
                booking_status: "CONFIRMED" as const,
                payment_status: "VERIFIED_DEMO" as const,
                updated_at: now,
              },
              payments: record.payments.map((p) =>
                p.provider_order_id === orderId
                  ? { ...p, status: "VERIFIED_DEMO" as const, provider_payment_id: receiptId, verified_at: now }
                  : p
              ),
            }
          : getBookingByRef(bookingRef);

        let emailResult = null;
        if (updated) {
          emailResult = await dispatchBookingConfirmationEmail(updated.booking);
        }

        const res = NextResponse.json({
          status: "VERIFIED_DEMO",
          demoPaymentMode: true,
          bookingRef,
          receiptId,
          email: emailResult,
          message:
            "DEMO PAYMENT RECORDED — no real payment occurred. Booking confirmed for demo preview.",
        });
        if (updated) {
          res.cookies.set(
            DEMO_RECEIPT_COOKIE_NAME,
            encodeReceiptSnapshot(updated.booking, updated.payments),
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
      }

      if (outcome === "CANCELLED") {
        if (!cookieFallback) {
          db.prepare(
            "UPDATE payments SET status = 'CANCELLED', raw_meta_json = ? WHERE id = ?"
          ).run(JSON.stringify({ demoOutcome: "CANCELLED", realCharge: false }), payment.id);
          db.prepare(
            "UPDATE bookings SET payment_status = 'PENDING', updated_at = datetime('now') WHERE id = ?"
          ).run(record.booking.id);
        }
        const updated = cookieFallback
          ? {
              booking: { ...record.booking, payment_status: "PENDING" as const },
              payments: record.payments.map((p) =>
                p.provider_order_id === orderId ? { ...p, status: "CANCELLED" as const } : p
              ),
            }
          : getBookingByRef(bookingRef);

        const res = NextResponse.json({
          status: "CANCELLED",
          demoPaymentMode: true,
          bookingRef,
          message: "Demo payment step was left pending. You may complete it anytime.",
        });
        if (updated) {
          res.cookies.set(
            DEMO_RECEIPT_COOKIE_NAME,
            encodeReceiptSnapshot(updated.booking, updated.payments),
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
      }

      // FAILED outcome
      if (!cookieFallback) {
        db.prepare(
          "UPDATE payments SET status = 'FAILED', raw_meta_json = ? WHERE id = ?"
        ).run(JSON.stringify({ demoOutcome: "FAILED", realCharge: false }), payment.id);
        db.prepare(
          "UPDATE bookings SET payment_status = 'FAILED', updated_at = datetime('now') WHERE id = ?"
        ).run(record.booking.id);
      }
      const updated = cookieFallback
        ? {
            booking: { ...record.booking, payment_status: "FAILED" as const },
            payments: record.payments.map((p) =>
              p.provider_order_id === orderId ? { ...p, status: "FAILED" as const } : p
            ),
          }
        : getBookingByRef(bookingRef);

      const res = NextResponse.json({
        status: "FAILED",
        demoPaymentMode: true,
        bookingRef,
        message: "Simulated demo payment failure recorded. No charge occurred. You can retry safely.",
      });
      if (updated) {
        res.cookies.set(
          DEMO_RECEIPT_COOKIE_NAME,
          encodeReceiptSnapshot(updated.booking, updated.payments),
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
    }

    // Live gateway verification path (requires secret key configured on server)
    const secret =
      payment.currency === "INR"
        ? process.env.RAZORPAY_KEY_SECRET || ""
        : process.env.UAE_GATEWAY_API_KEY || "";

    if (!secret || !providerPaymentId || !providerSignature) {
      return NextResponse.json(
        { error: "Live payment verification credentials are not configured." },
        { status: 503 }
      );
    }

    const valid = verifyHmacSignature(
      `${orderId}|${providerPaymentId}`,
      providerSignature,
      secret
    );
    if (!valid) {
      db.prepare("UPDATE payments SET status = 'FAILED' WHERE id = ?").run(payment.id);
      db.prepare(
        "UPDATE bookings SET payment_status = 'FAILED', updated_at = datetime('now') WHERE id = ?"
      ).run(record.booking.id);
      return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    }

    db.prepare(
      "UPDATE payments SET status = 'VERIFIED_DEMO', provider_payment_id = ?, verified_at = datetime('now') WHERE id = ?"
    ).run(providerPaymentId, payment.id);
    db.prepare(
      "UPDATE bookings SET booking_status = 'CONFIRMED', payment_status = 'VERIFIED_DEMO', updated_at = datetime('now') WHERE id = ?"
    ).run(record.booking.id);

    return NextResponse.json({
      status: "VERIFIED_DEMO",
      bookingRef,
      receiptId: providerPaymentId,
    });
  } catch (err) {
    console.error("POST /api/payments/verify error:", err);
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
