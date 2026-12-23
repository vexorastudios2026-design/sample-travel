import type { CurrencyCode } from "./types";

/**
 * DEMO EXCHANGE RATE CONFIGURATION
 * Clearly defined illustrative rate for client presentation.
 * 1 AED = 23.00 INR (configurable via NEXT_PUBLIC_DEMO_AED_TO_INR_RATE)
 * All converted prices are estimates until confirmed by the travel desk.
 */
const parsedEnvRate = Number(process.env.NEXT_PUBLIC_DEMO_AED_TO_INR_RATE);
export const DEMO_AED_TO_INR_RATE =
  Number.isFinite(parsedEnvRate) && parsedEnvRate > 0 ? parsedEnvRate : 23;

export const CURRENCY_COOKIE_NAME = "st_currency";

export const CURRENCY_META: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; label: string; region: string; gatewayLabel: string }
> = {
  INR: {
    code: "INR",
    symbol: "₹",
    label: "Indian Rupee",
    region: "India",
    gatewayLabel: "India INR Payment Gateway (Demo Placeholder — e.g. Razorpay)",
  },
  AED: {
    code: "AED",
    symbol: "د.إ",
    label: "UAE Dirham",
    region: "UAE",
    gatewayLabel: "UAE AED Payment Gateway (Demo Placeholder — e.g. Telr / Stripe UAE)",
  },
};

export function isValidCurrency(value: unknown): value is CurrencyCode {
  return value === "INR" || value === "AED";
}

export function getExchangeRate(from: CurrencyCode, to: CurrencyCode): number {
  if (from === to) return 1;
  if (from === "AED" && to === "INR") return DEMO_AED_TO_INR_RATE;
  // INR -> AED
  return 1 / DEMO_AED_TO_INR_RATE;
}

/**
 * Converts an amount from its stored base currency to the selected display currency.
 * Returns a clean rounded integer for INR and AED display consistency.
 */
export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return Math.round(amount);
  const rate = getExchangeRate(from, to);
  return Math.round(amount * rate);
}

/**
 * Formats an amount in the requested currency with proper symbol and grouping.
 * INR uses Indian numbering (en-IN: ₹1,25,000).
 * AED uses standard grouping with Arabic dirham symbol (د.إ 5,435).
 */
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  if (currency === "INR") {
    return `₹${new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(safe)}`;
  }
  return `د.إ ${new Intl.NumberFormat("en-AE", {
    maximumFractionDigits: 0,
  }).format(safe)}`;
}

export function formatConvertedPrice(
  baseAmount: number,
  baseCurrency: CurrencyCode,
  targetCurrency: CurrencyCode
): string {
  return formatCurrency(convertAmount(baseAmount, baseCurrency, targetCurrency), targetCurrency);
}

export interface PriceBreakdown {
  baseCurrency: CurrencyCode;
  selectedCurrency: CurrencyCode;
  isConverted: boolean;
  exchangeRateUsed: number;
  adultUnitBase: number;
  childUnitBase: number;
  roomSupplementBase: number;
  adultsTotalBase: number;
  childrenTotalBase: number;
  singleRoomCount: number;
  roomSupplementTotalBase: number;
  totalBase: number;
  adultUnitDisplay: number;
  childUnitDisplay: number;
  adultsTotalDisplay: number;
  childrenTotalDisplay: number;
  roomSupplementDisplay: number;
  totalDisplay: number;
}

/**
 * Authoritative booking price calculation shared by client preview and server creation.
 * Server always recomputes this from DB values — never trusts client totals.
 */
export function calculateBookingPrice(params: {
  baseCurrency: CurrencyCode;
  adultPriceBase: number;
  childPriceBase: number;
  singleRoomSupplementBase: number;
  adults: number;
  children: number;
  rooms: number;
  selectedCurrency: CurrencyCode;
}): PriceBreakdown {
  const {
    baseCurrency,
    adultPriceBase,
    childPriceBase,
    singleRoomSupplementBase,
    adults,
    children,
    rooms,
    selectedCurrency,
  } = params;

  const safeAdults = Math.max(1, Math.floor(adults));
  const safeChildren = Math.max(0, Math.floor(children));
  const safeRooms = Math.max(1, Math.floor(rooms));

  // If a guest books more rooms than pairs of adults (e.g. 1 adult in 1 room, or 2 adults in 2 rooms),
  // apply single occupancy supplement per extra solo room.
  const minDoubleRooms = Math.ceil(safeAdults / 2);
  const singleRoomCount =
    safeAdults === 1 ? 1 : Math.max(0, Math.min(safeRooms, safeAdults) - Math.max(0, safeAdults - safeRooms));
  const effectiveSingleRooms =
    safeRooms > minDoubleRooms
      ? safeRooms - minDoubleRooms
      : safeAdults === 1
      ? 1
      : 0;
  void singleRoomCount;

  const adultsTotalBase = safeAdults * adultPriceBase;
  const childrenTotalBase = safeChildren * childPriceBase;
  const roomSupplementTotalBase = effectiveSingleRooms * singleRoomSupplementBase;
  const totalBase = adultsTotalBase + childrenTotalBase + roomSupplementTotalBase;

  const rate = getExchangeRate(baseCurrency, selectedCurrency);
  const adultUnitDisplay = convertAmount(adultPriceBase, baseCurrency, selectedCurrency);
  const childUnitDisplay = convertAmount(childPriceBase, baseCurrency, selectedCurrency);
  const adultsTotalDisplay = adultUnitDisplay * safeAdults;
  const childrenTotalDisplay = childUnitDisplay * safeChildren;
  const roomSupplementDisplay = convertAmount(
    roomSupplementTotalBase,
    baseCurrency,
    selectedCurrency
  );
  const totalDisplay = adultsTotalDisplay + childrenTotalDisplay + roomSupplementDisplay;

  return {
    baseCurrency,
    selectedCurrency,
    isConverted: baseCurrency !== selectedCurrency,
    exchangeRateUsed: rate,
    adultUnitBase: adultPriceBase,
    childUnitBase: childPriceBase,
    roomSupplementBase: singleRoomSupplementBase,
    adultsTotalBase,
    childrenTotalBase,
    singleRoomCount: effectiveSingleRooms,
    roomSupplementTotalBase,
    totalBase,
    adultUnitDisplay,
    childUnitDisplay,
    adultsTotalDisplay,
    childrenTotalDisplay,
    roomSupplementDisplay,
    totalDisplay,
  };
}

export function getMinimumRooms(adults: number, maxGuestsPerRoom = 3): number {
  return Math.max(1, Math.ceil(Math.max(1, adults) / Math.max(1, maxGuestsPerRoom)));
}

export function getExchangeRateLabel(): string {
  return `1 AED = ₹${DEMO_AED_TO_INR_RATE.toFixed(2)} INR`;
}
