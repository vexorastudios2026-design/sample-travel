"use client";

import { useCurrency } from "./CurrencyProvider";
import { convertAmount, formatCurrency } from "@/lib/currency";
import type { CurrencyCode } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PriceDisplay({
  amount,
  baseCurrency,
  className,
  showBaseNote = false,
  suffix,
}: {
  amount: number;
  baseCurrency: CurrencyCode;
  className?: string;
  showBaseNote?: boolean;
  suffix?: string;
}) {
  const { currency } = useCurrency();
  const converted = convertAmount(amount, baseCurrency, currency);
  const isConverted = baseCurrency !== currency;

  return (
    <span className="inline-flex flex-col">
      <span className={cn("tabular-nums", className)}>
        {formatCurrency(converted, currency)}
        {suffix ? <span className="text-[0.72em] font-normal opacity-80"> {suffix}</span> : null}
      </span>
      {showBaseNote && isConverted ? (
        <span className="text-[11px] text-[#4F6468] tabular-nums mt-0.5">
          Est. from {formatCurrency(amount, baseCurrency)} ({baseCurrency} base)
        </span>
      ) : null}
    </span>
  );
}
