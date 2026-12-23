import crypto from "node:crypto";
import type { CurrencyCode } from "./types";

/**
 * PAYMENT GATEWAY ARCHITECTURE (DEMO / SANDBOX READY)
 *
 * - Supports INR (e.g. Razorpay India) and AED (e.g. Telr / Stripe UAE) routes.
 * - Never collects, transmits, or stores card numbers, CVVs, or OTPs.
 * - Live credentials MUST stay strictly in server environment variables.
 * - In DEMO_PAYMENT_MODE (default "true" when no live keys exist), all transactions
 *   are transparently marked VERIFIED_DEMO / FAILED / CANCELLED and never pretend
 *   real money was charged.
 */

export function isDemoPaymentMode(): boolean {
  if (process.env.DEMO_PAYMENT_MODE === "false") return false;
  return true;
}

export function getPaymentProviderForCurrency(currency: CurrencyCode): {
  providerKey: string;
  displayName: string;
  regionLabel: string;
  isConfiguredLive: boolean;
} {
  if (currency === "INR") {
    const liveKeyConfigured = Boolean(
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    );
    return {
      providerKey: liveKeyConfigured && !isDemoPaymentMode() ? "razorpay" : "demo_inr_gateway",
      displayName:
        liveKeyConfigured && !isDemoPaymentMode()
          ? "Razorpay (INR)"
          : "DEMO INR Payment Sandbox (Razorpay-Ready)",
      regionLabel: "India (INR ₹)",
      isConfiguredLive: liveKeyConfigured && !isDemoPaymentMode(),
    };
  }

  const aedLiveConfigured = Boolean(
    process.env.UAE_GATEWAY_MERCHANT_ID && process.env.UAE_GATEWAY_API_KEY
  );
  return {
    providerKey: aedLiveConfigured && !isDemoPaymentMode() ? "uae_gateway" : "demo_aed_gateway",
    displayName:
      aedLiveConfigured && !isDemoPaymentMode()
        ? "UAE Payment Gateway (AED)"
        : "DEMO AED Payment Sandbox (Telr / Stripe UAE-Ready)",
    regionLabel: "UAE (AED د.إ)",
    isConfiguredLive: aedLiveConfigured && !isDemoPaymentMode(),
  };
}

export function generateOrderId(currency: CurrencyCode): string {
  const token = crypto.randomBytes(6).toString("hex").toUpperCase();
  const prefix = isDemoPaymentMode() ? "DEMO_ORD" : "ORD";
  return `${prefix}_${currency}_${token}`;
}

export function generatePaymentReceiptId(currency: CurrencyCode): string {
  const token = crypto.randomBytes(6).toString("hex").toUpperCase();
  const prefix = isDemoPaymentMode() ? "DEMO_PAY" : "PAY";
  return `${prefix}_${currency}_${token}`;
}

/**
 * Verifies a gateway webhook / callback HMAC-SHA256 signature.
 * Uses constant-time comparison to prevent timing attacks.
 */
export function verifyHmacSignature(
  payload: string,
  receivedSignature: string,
  secret: string
): boolean {
  if (!payload || !receivedSignature || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(receivedSignature, "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
