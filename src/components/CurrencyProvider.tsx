"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  CURRENCY_COOKIE_NAME,
  DEMO_AED_TO_INR_RATE,
  isValidCurrency,
} from "@/lib/currency";
import type { CurrencyCode } from "@/lib/types";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (next: CurrencyCode) => void;
  exchangeRate: number;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export function CurrencyProvider({
  initialCurrency = "INR",
  children,
}: {
  initialCurrency?: CurrencyCode;
  children: React.ReactNode;
}) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(initialCurrency);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CURRENCY_COOKIE_NAME);
      if (isValidCurrency(saved) && saved !== currency) {
        setCurrencyState(saved);
        document.cookie = `${CURRENCY_COOKIE_NAME}=${saved}; path=/; max-age=2592000; SameSite=Lax`;
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCurrency = (next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      window.localStorage.setItem(CURRENCY_COOKIE_NAME, next);
      document.cookie = `${CURRENCY_COOKIE_NAME}=${next}; path=/; max-age=2592000; SameSite=Lax`;
    } catch {
      // ignore storage errors
    }
  };

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      exchangeRate: DEMO_AED_TO_INR_RATE,
    }),
    [currency]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return ctx;
}
