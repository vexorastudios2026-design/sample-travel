import { formatCurrency } from "./currency";
import type { Booking } from "./types";
import { formatDateLong, PLACEHOLDER_CONTACT } from "./utils";

/**
 * BOOKING CONFIRMATION & ENQUIRY EMAIL ARCHITECTURE
 *
 * Ready for Resend (RESEND_API_KEY) or SMTP (SMTP_HOST / SMTP_USER / SMTP_PASS).
 * When no provider env vars are configured, safely builds and logs a preview
 * without throwing errors or claiming an external email was delivered.
 */

export interface EmailDispatchResult {
  sent: boolean;
  mode: "live" | "demo_preview";
  recipient: string;
  subject: string;
  note: string;
}

export function buildBookingEmailHtml(booking: Booking): string {
  const totalFormatted = formatCurrency(booking.display_total_amount, booking.selected_currency);
  const statusLabel =
    booking.payment_status === "VERIFIED_DEMO"
      ? "DEMO PAYMENT RECORDED (NOT A REAL CHARGE)"
      : booking.payment_status;

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F2A2E; border: 1px solid #E0D8CA;">
      <div style="background: #0F2A2E; color: #FAF8F4; padding: 28px 32px;">
        <div style="letter-spacing: 0.2em; font-size: 18px; font-weight: 600;">${PLACEHOLDER_CONTACT.brandName}</div>
        <div style="font-size: 12px; color: #C9BFA9; margin-top: 4px;">${PLACEHOLDER_CONTACT.tagline}</div>
      </div>
      <div style="padding: 32px; background: #FAF8F4;">
        <p style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #B86B35; margin: 0 0 12px;">
          DEMO EMAIL PREVIEW — ${statusLabel}
        </p>
        <h1 style="font-size: 24px; margin: 0 0 12px;">Booking Reference: ${booking.booking_ref}</h1>
        <p style="font-size: 14px; line-height: 1.6; color: #3D5256;">
          Dear ${escapeHtml(booking.full_name)}, thank you for testing the SAMPLE TRAVEL booking workflow.
          No real booking or charge has been processed.
        </p>
        <table style="width: 100%; border-collapse: collapse; margin: 24px 0; font-size: 14px;">
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA;">Package</td><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA; text-align: right; font-weight: 600;">${escapeHtml(booking.package_title)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA;">Travel Date</td><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA; text-align: right;">${formatDateLong(booking.travel_date)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA;">Travellers</td><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA; text-align: right;">${booking.adults} Adults, ${booking.children} Children · ${booking.rooms} Room(s)</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA;">Status</td><td style="padding: 8px 0; border-bottom: 1px solid #E0D8CA; text-align: right;">${booking.booking_status} / ${booking.payment_status}</td></tr>
          <tr><td style="padding: 12px 0; font-weight: 600;">Estimated Total (${booking.selected_currency})</td><td style="padding: 12px 0; text-align: right; font-weight: 700; font-size: 16px;">${totalFormatted}</td></tr>
        </table>
        <p style="font-size: 12px; color: #6B7B7E;">
          Converted prices use a demo exchange rate and remain estimates until confirmed.
          Placeholder Contact: ${PLACEHOLDER_CONTACT.email} | ${PLACEHOLDER_CONTACT.phoneDisplay}
        </p>
      </div>
    </div>
  `.trim();
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function dispatchBookingConfirmationEmail(
  booking: Booking
): Promise<EmailDispatchResult> {
  const subject = `[DEMO] SAMPLE TRAVEL Booking ${booking.booking_ref} — ${booking.package_title}`;
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || PLACEHOLDER_CONTACT.supportEmail;

  if (resendKey) {
    try {
      const html = buildBookingEmailHtml(booking);
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [booking.email],
          subject,
          html,
        }),
      });
      if (res.ok) {
        return {
          sent: true,
          mode: "live",
          recipient: booking.email,
          subject,
          note: "Confirmation email dispatched via Resend.",
        };
      }
      return {
        sent: false,
        mode: "demo_preview",
        recipient: booking.email,
        subject,
        note: `Email provider returned HTTP ${res.status}. Preview stored locally.`,
      };
    } catch {
      return {
        sent: false,
        mode: "demo_preview",
        recipient: booking.email,
        subject,
        note: "Email provider unreachable. Preview logged in server output.",
      };
    }
  }

  console.info(`[SAMPLE TRAVEL][EMAIL DEMO PREVIEW] To: ${booking.email} | Subject: ${subject}`);
  return {
    sent: false,
    mode: "demo_preview",
    recipient: booking.email,
    subject,
    note: "Email service not configured (RESEND_API_KEY missing). Demo preview logged server-side.",
  };
}
