import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import type { Booking, PaymentRecord } from "./types";

export const DEMO_RECEIPT_COOKIE_NAME = "st_demo_receipt";

interface ReceiptSnapshot {
  booking: Booking;
  payments: PaymentRecord[];
  exp: number;
}

function getSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const seed = [
    "sample-travel-receipt-v1",
    process.env.DEMO_ADMIN_PASSWORD || "admin123",
    process.env.VERCEL_PROJECT_ID || "local-dev",
  ].join(":");
  return crypto.createHash("sha256").update(seed).digest("hex");
}

function sign(encoded: string): string {
  return crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
}

export function encodeReceiptSnapshot(booking: Booking, payments: PaymentRecord[]): string {
  const payload: ReceiptSnapshot = {
    booking,
    payments: payments.slice(0, 2),
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function decodeReceiptSnapshot(
  token: string | undefined,
  expectedRef?: string
): { booking: Booking; payments: PaymentRecord[] } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = sign(encoded);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as ReceiptSnapshot;
    if (!parsed?.booking?.booking_ref || Date.now() > parsed.exp) return null;
    if (
      expectedRef &&
      parsed.booking.booking_ref.toUpperCase() !== expectedRef.toUpperCase()
    ) {
      return null;
    }
    return { booking: parsed.booking, payments: parsed.payments || [] };
  } catch {
    return null;
  }
}

export function getReceiptFromRequest(
  req: NextRequest,
  expectedRef: string
): { booking: Booking; payments: PaymentRecord[] } | null {
  return decodeReceiptSnapshot(
    req.cookies.get(DEMO_RECEIPT_COOKIE_NAME)?.value,
    expectedRef
  );
}
