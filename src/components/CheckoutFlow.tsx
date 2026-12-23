"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Info,
  Lock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useCurrency } from "./CurrencyProvider";
import {
  calculateBookingPrice,
  CURRENCY_META,
  formatCurrency,
  getExchangeRateLabel,
  getMinimumRooms,
} from "@/lib/currency";
import type { TravelPackage } from "@/lib/types";
import { cn, formatDateLong } from "@/lib/utils";

type BookingStep = 1 | 2 | 3 | 4 | 5;

const STEPS: Array<{ num: BookingStep; label: string }> = [
  { num: 1, label: "Package" },
  { num: 2, label: "Dates & Guests" },
  { num: 3, label: "Traveller Details" },
  { num: 4, label: "Review Summary" },
  { num: 5, label: "Demo Payment" },
];

export function CheckoutFlow({
  packages,
  initialPackageSlug,
  initialDate,
  initialAdults,
  initialChildren,
  initialRooms,
}: {
  packages: TravelPackage[];
  initialPackageSlug?: string;
  initialDate?: string;
  initialAdults?: number;
  initialChildren?: number;
  initialRooms?: number;
}) {
  const router = useRouter();
  const { currency, setCurrency } = useCurrency();

  const defaultPkg =
    packages.find((p) => p.slug === initialPackageSlug) || packages[0];

  const [step, setStep] = useState<BookingStep>(initialPackageSlug ? 2 : 1);
  const [selectedSlug, setSelectedSlug] = useState(defaultPkg?.slug || "");
  const pkg = packages.find((p) => p.slug === selectedSlug) || defaultPkg;

  const [travelDate, setTravelDate] = useState(
    initialDate && pkg?.available_dates.includes(initialDate)
      ? initialDate
      : pkg?.available_dates[0] || "2027-02-15"
  );
  const [adults, setAdults] = useState(Math.max(1, initialAdults || 2));
  const [childrenCount, setChildrenCount] = useState(Math.max(0, initialChildren || 0));
  const [rooms, setRooms] = useState(Math.max(1, initialRooms || 1));

  // Traveller details
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [specialRequirements, setSpecialRequirements] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Created booking awaiting demo payment verification
  const [createdOrder, setCreatedOrder] = useState<{
    bookingRef: string;
    orderId: string;
    providerDisplayName: string;
    demoPaymentMode: boolean;
  } | null>(null);

  const minRooms = useMemo(
    () => getMinimumRooms(adults, pkg?.max_guests_per_room || 3),
    [adults, pkg?.max_guests_per_room]
  );
  const effectiveRooms = Math.max(rooms, minRooms);

  const pricing = useMemo(() => {
    if (!pkg) return null;
    return calculateBookingPrice({
      baseCurrency: pkg.base_currency,
      adultPriceBase: pkg.adult_price_base,
      childPriceBase: pkg.child_price_base,
      singleRoomSupplementBase: pkg.single_room_supplement_base,
      adults,
      children: childrenCount,
      rooms: effectiveRooms,
      selectedCurrency: currency,
    });
  }, [pkg, adults, childrenCount, effectiveRooms, currency]);

  if (!pkg || !pricing) {
    return (
      <div className="rounded-2xl border border-[#DFD7C8] bg-white p-10 text-center">
        <p className="text-[#4F6468]">No travel packages are currently available.</p>
        <Link
          href="/packages"
          className="mt-4 inline-block rounded-full bg-[#0F2A2E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white"
        >
          Browse Packages
        </Link>
      </div>
    );
  }

  const validateTravellerDetails = () => {
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errs.email = "Enter a valid email address.";
    if (!/^[+\d\s\-()]{7,24}$/.test(phone.trim()))
      errs.phone = "Enter a valid contact phone number.";
    if (!/^[+\d\s\-()]{7,24}$/.test(whatsapp.trim()))
      errs.whatsapp = "Enter a valid WhatsApp number.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreateBookingOrder = async () => {
    setGlobalError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          travelDate,
          adults,
          children: childrenCount,
          rooms: effectiveRooms,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          whatsapp: whatsapp.trim(),
          specialRequirements: specialRequirements.trim(),
          selectedCurrency: currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGlobalError(data.error || "Unable to create booking order.");
        if (data.fieldErrors) {
          const flat: Record<string, string> = {};
          for (const [k, v] of Object.entries(data.fieldErrors)) {
            if (Array.isArray(v) && v[0]) flat[k] = String(v[0]);
          }
          setFieldErrors(flat);
          setStep(3);
        }
        return;
      }

      setCreatedOrder({
        bookingRef: data.bookingRef,
        orderId: data.orderId,
        providerDisplayName: data.provider?.displayName || "Demo Payment Sandbox",
        demoPaymentMode: Boolean(data.demoPaymentMode),
      });
      setStep(5);
    } catch {
      setGlobalError("Network error while creating booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyDemoPayment = async (outcome: "SUCCESS" | "FAILED" | "CANCELLED") => {
    if (!createdOrder) return;
    setGlobalError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingRef: createdOrder.bookingRef,
          orderId: createdOrder.orderId,
          demoOutcome: outcome,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGlobalError(data.error || "Payment verification error.");
        return;
      }
      router.push(`/booking/${createdOrder.bookingRef}`);
    } catch {
      setGlobalError("Could not reach server verification endpoint.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Progress Stepper */}
      <nav aria-label="Booking progress" className="overflow-x-auto pb-2">
        <ol className="flex items-center min-w-[580px] gap-2">
          {STEPS.map((s, idx) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <React.Fragment key={s.num}>
                <li className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                      done
                        ? "bg-[#2E6F5E] text-white"
                        : current
                        ? "bg-[#0F2A2E] text-white"
                        : "border border-[#D7CEBD] bg-white text-[#7C8E91]"
                    )}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : s.num}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold uppercase tracking-[0.08em]",
                      current ? "text-[#0F2A2E]" : done ? "text-[#2E6F5E]" : "text-[#7C8E91]"
                    )}
                  >
                    {s.label}
                  </span>
                </li>
                {idx < STEPS.length - 1 ? (
                  <li className="h-px flex-1 bg-[#DFD7C8] mx-1" aria-hidden="true" />
                ) : null}
              </React.Fragment>
            );
          })}
        </ol>
      </nav>

      {globalError ? (
        <div className="rounded-xl border border-[#E6B3A3] bg-[#FDF1ED] px-4 py-3 text-sm text-[#8F3519] flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{globalError}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Step Area */}
        <div className="lg:col-span-8 rounded-2xl border border-[#DFD7C8] bg-white p-6 sm:p-8">
          {/* STEP 1: SELECT PACKAGE */}
          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-medium text-[#0F2A2E]">
                  Step 1: Choose Your Package
                </h2>
                <p className="mt-1 text-sm text-[#4F6468]">
                  Select any sample holiday package below to continue booking.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {packages.map((p) => {
                  const active = p.slug === selectedSlug;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => {
                        setSelectedSlug(p.slug);
                        setTravelDate(p.available_dates[0] || "2027-02-15");
                      }}
                      className={cn(
                        "cursor-pointer text-left rounded-xl border p-4 transition-all",
                        active
                          ? "border-[#0F2A2E] bg-[#F6F3EC] ring-1 ring-[#0F2A2E]"
                          : "border-[#E3DBCC] hover:border-[#B86B35]"
                      )}
                    >
                      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B86B35]">
                        {p.destination_name} · {p.duration_nights}N/{p.duration_days}D
                      </div>
                      <div className="mt-1 font-semibold text-[#0F2A2E]">{p.title}</div>
                      <div className="mt-2 text-xs text-[#4F6468] tabular-nums">
                        Base: {formatCurrency(p.adult_price_base, p.base_currency)} ({p.base_currency})
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#0F2A2E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#B86B35] transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 2: DATES & TRAVELLERS */}
          {step === 2 ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-medium text-[#0F2A2E]">
                  Step 2: Travel Date &amp; Travellers
                </h2>
                <p className="mt-1 text-sm text-[#4F6468]">
                  Choose your departure date, guest counts, and preferred billing currency.
                </p>
              </div>

              {/* Currency Selector inline */}
              <div className="rounded-xl border border-[#EAE2D4] bg-[#FAF8F4] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E]">
                    Checkout &amp; Payment Currency
                  </div>
                  <div className="text-[11px] text-[#6B7F83]">
                    {CURRENCY_META[currency].gatewayLabel}
                  </div>
                </div>
                <div className="inline-flex rounded-full border border-[#DFD7C8] bg-white p-0.5">
                  {(["INR", "AED"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={cn(
                        "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        currency === code
                          ? "bg-[#0F2A2E] text-white"
                          : "text-[#4F6468] hover:text-[#0F2A2E]"
                      )}
                    >
                      {code === "INR" ? "₹ INR" : "د.إ AED"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Available Departure Date
                  </label>
                  <select
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  >
                    {pkg.available_dates.map((d) => (
                      <option key={d} value={d}>
                        {formatDateLong(d)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Adults (12+)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={adults}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(20, Number(e.target.value) || 1));
                      setAdults(val);
                      const req = getMinimumRooms(val, pkg.max_guests_per_room);
                      if (rooms < req) setRooms(req);
                    }}
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm tabular-nums text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Children (2–11)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={childrenCount}
                    onChange={(e) =>
                      setChildrenCount(Math.max(0, Math.min(15, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm tabular-nums text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Number of Rooms (Minimum {minRooms} for {adults} adults)
                  </label>
                  <input
                    type="number"
                    min={minRooms}
                    max={10}
                    value={effectiveRooms}
                    onChange={(e) =>
                      setRooms(Math.max(minRooms, Math.min(10, Number(e.target.value) || minRooms)))
                    }
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm tabular-nums text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#4F6468] hover:text-[#0F2A2E]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Change Package</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#0F2A2E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#B86B35] transition-colors"
                >
                  <span>Traveller Details</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 3: CUSTOMER INFO */}
          {step === 3 ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-medium text-[#0F2A2E]">
                  Step 3: Customer Information
                </h2>
                <p className="mt-1 text-sm text-[#4F6468]">
                  Enter sample traveller details to generate your booking reference. No real
                  data is required for the demo.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Demo Traveller Name"
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                  {fieldErrors.fullName ? (
                    <p className="mt-1 text-xs text-[#9E3A1C]">{fieldErrors.fullName}</p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                  {fieldErrors.email ? (
                    <p className="mt-1 text-xs text-[#9E3A1C]">{fieldErrors.email}</p>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+00 000 000 0000"
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                  {fieldErrors.phone ? (
                    <p className="mt-1 text-xs text-[#9E3A1C]">{fieldErrors.phone}</p>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+00 000 000 0000"
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                  {fieldErrors.whatsapp ? (
                    <p className="mt-1 text-xs text-[#9E3A1C]">{fieldErrors.whatsapp}</p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                    Special Requirements (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequirements}
                    onChange={(e) => setSpecialRequirements(e.target.value)}
                    placeholder="Dietary preferences, accessibility notes, bed preference, celebration notes..."
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#4F6468] hover:text-[#0F2A2E]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateTravellerDetails()) setStep(4);
                  }}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#0F2A2E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#B86B35] transition-colors"
                >
                  <span>Review Summary</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 4: COMPLETE SUMMARY BEFORE PAYMENT */}
          {step === 4 ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-medium text-[#0F2A2E]">
                  Step 4: Review Complete Booking Summary
                </h2>
                <p className="mt-1 text-sm text-[#4F6468]">
                  Verify all details below. Total amount will be recalculated authoritatively
                  on the server before creating your demo payment order.
                </p>
              </div>

              <div className="rounded-xl border border-[#EAE2D4] bg-[#FAF8F4] divide-y divide-[#E5DDD0] text-sm">
                <SummaryRow label="Selected Package" value={pkg.title} />
                <SummaryRow label="Destination" value={`${pkg.destination_name}, ${pkg.country}`} />
                <SummaryRow label="Travel Date" value={formatDateLong(travelDate)} />
                <SummaryRow
                  label="Travellers & Rooms"
                  value={`${adults} Adult(s), ${childrenCount} Child(ren) · ${effectiveRooms} Room(s)`}
                />
                <SummaryRow label="Lead Traveller" value={fullName} />
                <SummaryRow label="Email" value={email} />
                <SummaryRow label="Phone / WhatsApp" value={`${phone} / ${whatsapp}`} />
                {specialRequirements ? (
                  <SummaryRow label="Special Requests" value={specialRequirements} />
                ) : null}
                <SummaryRow label="Selected Currency" value={`${currency} (${CURRENCY_META[currency].symbol})`} />
                <SummaryRow
                  label="Total Estimated Amount"
                  value={formatCurrency(pricing.totalDisplay, currency)}
                  strong
                />
              </div>

              <div className="rounded-xl border border-[#DFD7C8] bg-[#F1ECE2]/70 p-4 text-xs text-[#3F5457] flex items-start gap-2.5">
                <Info className="h-4 w-4 text-[#B86B35] shrink-0 mt-0.5" />
                <span>
                  By proceeding, a booking record and sandbox order will be stored in the local
                  demo database. Converted amounts use demo rate {getExchangeRateLabel()} and
                  remain estimates until confirmed.
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#4F6468] hover:text-[#0F2A2E]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Edit Details</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleCreateBookingOrder}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#B86B35] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#9C5728] transition-colors disabled:opacity-60"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>{submitting ? "Creating Order..." : "Proceed to Demo Payment"}</span>
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 5: DEMO PAYMENT MODE (NO CARD/CVV/OTP INPUTS) */}
          {step === 5 && createdOrder ? (
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF3E3] border border-[#E5C597] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A5B13]">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>DEMO PAYMENT MODE — No Real Money Charged</span>
              </div>

              <div>
                <h2 className="font-display text-3xl font-medium text-[#0F2A2E]">
                  Step 5: Server-Verified Sandbox Checkout
                </h2>
                <p className="mt-1.5 text-sm text-[#4F6468] leading-relaxed">
                  For security and compliance, this demo intentionally does{" "}
                  <strong>not</strong> collect card numbers, CVVs, or OTPs. Choose a simulated
                  gateway outcome below to test the server verification, confirmation, and
                  failure/retry flows end-to-end.
                </p>
              </div>

              <div className="rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] p-5 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#4F6468]">Booking Reference</span>
                  <span className="font-mono font-semibold text-[#0F2A2E]">
                    {createdOrder.bookingRef}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4F6468]">Sandbox Order ID</span>
                  <span className="font-mono text-xs text-[#0F2A2E]">
                    {createdOrder.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4F6468]">Gateway Route</span>
                  <span className="text-right font-medium text-[#0F2A2E]">
                    {createdOrder.providerDisplayName}
                  </span>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-[#DFD7C8] text-base font-semibold text-[#0F2A2E] tabular-nums">
                  <span>Amount ({currency})</span>
                  <span>{formatCurrency(pricing.totalDisplay, currency)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerifyDemoPayment("SUCCESS")}
                  className="cursor-pointer flex flex-col items-center justify-center gap-1.5 rounded-xl bg-[#2E6F5E] px-4 py-4 text-white transition-colors hover:bg-[#235749] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                    Simulate Success
                  </span>
                  <span className="text-[10px] text-[#D7EDE6]">Marks VERIFIED_DEMO</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerifyDemoPayment("FAILED")}
                  className="cursor-pointer flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#C96B52] bg-[#FDF1ED] px-4 py-4 text-[#8F3519] transition-colors hover:bg-[#F9E1D9] disabled:opacity-60"
                >
                  <XCircle className="h-5 w-5" />
                  <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                    Simulate Failure
                  </span>
                  <span className="text-[10px]">Tests retry screen</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerifyDemoPayment("CANCELLED")}
                  className="cursor-pointer flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#CFC6B6] bg-white px-4 py-4 text-[#0F2A2E] transition-colors hover:bg-[#F1ECE2] disabled:opacity-60"
                >
                  <CreditCard className="h-5 w-5 text-[#6B7F83]" />
                  <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                    Leave Pending
                  </span>
                  <span className="text-[10px] text-[#6B7F83]">Pay later status</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Sticky Price Summary Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#DFD7C8] bg-white overflow-hidden">
            <div className="relative aspect-[16/9] bg-[#EDE7DC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pkg.gallery[0] || "/images/kashmir.jpg"}
                alt={pkg.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full bg-[#0F2A2E]/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                Demo Data
              </span>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B86B35]">
                  {pkg.destination_name}, {pkg.country}
                </div>
                <h3 className="font-display text-2xl font-medium text-[#0F2A2E] mt-0.5">
                  {pkg.title}
                </h3>
                <div className="text-xs text-[#6B7F83] mt-1">
                  {pkg.duration_label} · {formatDateLong(travelDate)}
                </div>
              </div>

              <div className="space-y-2 border-t border-[#ECE5D9] pt-4 text-xs text-[#4F6468]">
                <div className="flex justify-between tabular-nums">
                  <span>
                    {adults} Adult(s) × {formatCurrency(pricing.adultUnitDisplay, currency)}
                  </span>
                  <span className="text-[#0F2A2E] font-medium">
                    {formatCurrency(pricing.adultsTotalDisplay, currency)}
                  </span>
                </div>
                {childrenCount > 0 ? (
                  <div className="flex justify-between tabular-nums">
                    <span>
                      {childrenCount} Child(ren) ×{" "}
                      {formatCurrency(pricing.childUnitDisplay, currency)}
                    </span>
                    <span className="text-[#0F2A2E] font-medium">
                      {formatCurrency(pricing.childrenTotalDisplay, currency)}
                    </span>
                  </div>
                ) : null}
                {pricing.roomSupplementDisplay > 0 ? (
                  <div className="flex justify-between tabular-nums">
                    <span>Solo room supplement</span>
                    <span className="text-[#0F2A2E] font-medium">
                      {formatCurrency(pricing.roomSupplementDisplay, currency)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between items-baseline pt-3 border-t border-[#ECE5D9] text-sm font-semibold text-[#0F2A2E] tabular-nums">
                  <span>Estimated Total ({currency})</span>
                  <span className="text-xl">
                    {formatCurrency(pricing.totalDisplay, currency)}
                  </span>
                </div>
              </div>

              {pricing.isConverted ? (
                <p className="rounded-lg bg-[#FAF8F4] border border-[#E6DFD2] p-2.5 text-[11px] text-[#4F6468]">
                  Converted from {formatCurrency(pricing.totalBase, pricing.baseCurrency)} base
                  amount at demo rate {getExchangeRateLabel()}. Estimates until confirmed.
                </p>
              ) : null}

              <div className="flex items-center gap-1.5 text-[11px] text-[#6B7F83]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2E6F5E] shrink-0" />
                <span>No card numbers, CVV, or OTPs collected.</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-4 py-3">
      <span className="text-[#6B7F83]">{label}</span>
      <span
        className={cn(
          "text-[#0F2A2E] sm:text-right break-words",
          strong ? "text-lg font-bold tabular-nums" : "font-medium"
        )}
      >
        {value}
      </span>
    </div>
  );
}
