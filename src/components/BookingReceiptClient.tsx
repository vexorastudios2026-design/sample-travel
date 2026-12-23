"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Printer,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import type { Booking, PaymentRecord } from "@/lib/types";
import { formatDateLong } from "@/lib/utils";

export function BookingReceiptClient({
  booking,
  payments,
}: {
  booking: Booking;
  payments: PaymentRecord[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const latestPayment = payments[0];

  const isConfirmed = booking.payment_status === "VERIFIED_DEMO";
  const isFailed = booking.payment_status === "FAILED";

  const handleRetryPayment = async (outcome: "SUCCESS" | "FAILED") => {
    setBusy(true);
    setError("");
    try {
      const retryRes = await fetch("/api/payments/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingRef: booking.booking_ref }),
      });
      const retryData = await retryRes.json();
      if (!retryRes.ok) {
        setError(retryData.error || "Could not start retry attempt.");
        return;
      }

      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingRef: booking.booking_ref,
          orderId: retryData.orderId,
          demoOutcome: outcome,
        }),
      });
      if (!verifyRes.ok) {
        setError("Verification failed on server.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while retrying demo payment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Status Banner */}
      <div
        className={
          isConfirmed
            ? "rounded-2xl border border-[#B9DDD0] bg-[#EEF7F3] p-6 sm:p-8"
            : isFailed
            ? "rounded-2xl border border-[#E6B3A3] bg-[#FDF1ED] p-6 sm:p-8"
            : "rounded-2xl border border-[#E5D2AD] bg-[#FFF8EB] p-6 sm:p-8"
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {isConfirmed ? (
              <CheckCircle2 className="h-7 w-7 text-[#2E6F5E] shrink-0 mt-0.5" />
            ) : isFailed ? (
              <XCircle className="h-7 w-7 text-[#9E3A1C] shrink-0 mt-0.5" />
            ) : (
              <Clock className="h-7 w-7 text-[#9A6513] shrink-0 mt-0.5" />
            )}
            <div>
              <span className="inline-block rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0F2A2E] mb-2">
                DEMO PAYMENT MODE — Not a real charge
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0F2A2E]">
                {isConfirmed
                  ? "Booking Confirmed (Demo)"
                  : isFailed
                  ? "Payment Failed — Retry Available"
                  : "Payment Pending"}
              </h1>
              <p className="mt-1.5 text-sm text-[#3F5457]">
                {isConfirmed
                  ? "Your booking reference is confirmed in the demo database after server verification. No real transaction occurred."
                  : isFailed
                  ? "The simulated demo payment attempt did not succeed. Your booking details remain saved so you can retry cleanly."
                  : "Your booking request is recorded and awaits payment verification in the sandbox."}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white px-4 py-2.5 border border-[#DFD7C8] text-right">
            <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6B7F83]">
              Booking Ref
            </span>
            <span className="font-mono text-base font-bold text-[#0F2A2E]">
              {booking.booking_ref}
            </span>
          </div>
        </div>

        {error ? (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs text-[#9E3A1C]">
            <AlertTriangle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        ) : null}

        {!isConfirmed ? (
          <div className="no-print mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRetryPayment("SUCCESS")}
              className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2E6F5E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#225447] disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{busy ? "Processing..." : "Retry Demo Payment (Success)"}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRetryPayment("FAILED")}
              className="cursor-pointer rounded-full border border-[#C96B52] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#8F3519] disabled:opacity-60"
            >
              Simulate Another Failure
            </button>
          </div>
        ) : null}
      </div>

      {/* Receipt Details */}
      <div className="rounded-2xl border border-[#DFD7C8] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE5D9] pb-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#0F2A2E]">
              Booking &amp; Demo Payment Receipt
            </h2>
            <p className="text-xs text-[#6B7F83]">
              Issued by SAMPLE TRAVEL (Demo Platform) — Placeholder confirmation record
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#DFD7C8] px-4 py-2 text-xs font-medium text-[#0F2A2E] hover:bg-[#F1ECE2]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Package</dt>
            <dd className="font-semibold text-[#0F2A2E] mt-0.5">{booking.package_title}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Destination</dt>
            <dd className="font-medium text-[#0F2A2E] mt-0.5">{booking.destination_name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Travel Date</dt>
            <dd className="font-medium text-[#0F2A2E] mt-0.5">
              {formatDateLong(booking.travel_date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Travellers</dt>
            <dd className="font-medium text-[#0F2A2E] mt-0.5">
              {booking.adults} Adults, {booking.children} Children · {booking.rooms} Room(s)
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Lead Traveller</dt>
            <dd className="font-medium text-[#0F2A2E] mt-0.5">{booking.full_name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Contact</dt>
            <dd className="font-medium text-[#0F2A2E] mt-0.5">
              {booking.email} · {booking.phone}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Booking Status</dt>
            <dd className="mt-0.5">
              <span className="inline-flex rounded-full bg-[#F1ECE2] px-2.5 py-0.5 text-xs font-semibold text-[#0F2A2E]">
                {booking.booking_status}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.1em] text-[#6B7F83]">Payment Status</dt>
            <dd className="mt-0.5">
              <span className="inline-flex rounded-full bg-[#F1ECE2] px-2.5 py-0.5 text-xs font-semibold text-[#0F2A2E]">
                {booking.payment_status}
              </span>
            </dd>
          </div>
        </dl>

        <div className="rounded-xl bg-[#FAF8F4] border border-[#E6DFD2] p-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-[#4F6468] tabular-nums">
            <span>Original Base Total ({booking.base_currency})</span>
            <span>{formatCurrency(booking.base_total_amount, booking.base_currency)}</span>
          </div>
          <div className="flex justify-between font-bold text-[#0F2A2E] text-base pt-2 border-t border-[#DFD7C8] tabular-nums">
            <span>Checkout Total ({booking.selected_currency})</span>
            <span>{formatCurrency(booking.display_total_amount, booking.selected_currency)}</span>
          </div>
          {latestPayment ? (
            <div className="pt-2 text-[11px] font-mono text-[#6B7F83]">
              Order: {latestPayment.provider_order_id}
              {latestPayment.provider_payment_id
                ? ` · Receipt: ${latestPayment.provider_payment_id}`
                : ""}
            </div>
          ) : null}
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/packages"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F2A2E] underline underline-offset-4 hover:text-[#B86B35]"
          >
            Browse More Packages
          </Link>
          <Link
            href="/"
            className="rounded-full bg-[#0F2A2E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#B86B35] transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
