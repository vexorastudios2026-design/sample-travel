"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useCurrency } from "./CurrencyProvider";
import type { CurrencyCode } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/destinations", label: "Destinations" },
  { href: "/packages", label: "Packages" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { currency, setCurrency } = useCurrency();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminRoute = pathname.startsWith("/admin");
  if (isAdminRoute) return null;

  const handleCurrency = (code: CurrencyCode) => {
    setCurrency(code);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DFD7C8] bg-[#FAF8F4]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 sm:h-18 max-w-7xl items-center justify-between px-3.5 sm:px-6 lg:px-8 gap-2 sm:gap-4">
        <BrandLogo tone="dark" className="min-w-0" />

        <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[13px] font-medium tracking-[0.06em] uppercase transition-colors relative py-1",
                  active
                    ? "text-[#0F2A2E]"
                    : "text-[#4F6468] hover:text-[#0F2A2E]"
                )}
              >
                {item.label}
                {active ? (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#B86B35]" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Currency Selector */}
          <div
            className="inline-flex items-center rounded-full border border-[#DFD7C8] bg-[#F1ECE2] p-0.5"
            role="group"
            aria-label="Select display currency"
          >
            {(["INR", "AED"] as CurrencyCode[]).map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCurrency(code)}
                  className={cn(
                    "cursor-pointer rounded-full px-2 sm:px-3 py-1.5 text-[11px] font-semibold tracking-[0.02em] transition-all tabular-nums whitespace-nowrap",
                    active
                      ? "bg-[#0F2A2E] text-[#FAF8F4] shadow-xs"
                      : "text-[#4F6468] hover:text-[#0F2A2E]"
                  )}
                  aria-pressed={active}
                >
                  {code === "INR" ? "₹ INR" : "د.إ AED"}
                </button>
              );
            })}
          </div>

          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#DFD7C8] px-3 py-1.5 text-[11px] font-medium tracking-[0.05em] uppercase text-[#4F6468] transition-colors hover:border-[#0F2A2E] hover:text-[#0F2A2E]"
            title="Admin Operations Console"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>

          <Link
            href="/packages"
            className="hidden md:inline-flex items-center justify-center rounded-full bg-[#B86B35] px-4.5 py-2 text-[12px] font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#9C5728]"
          >
            Book a Trip
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-full border border-[#DFD7C8] p-2 text-[#0F2A2E] hover:bg-[#F1ECE2]"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen ? (
        <div className="lg:hidden border-t border-[#DFD7C8] bg-[#FAF8F4] px-4 pt-3 pb-6 shadow-lg">
          <nav className="flex flex-col divide-y divide-[#EAE2D4]" aria-label="Mobile navigation">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-medium uppercase tracking-[0.08em] text-[#0F2A2E]"
            >
              Home
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium uppercase tracking-[0.08em] text-[#0F2A2E]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-medium uppercase tracking-[0.08em] text-[#4F6468] flex items-center gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </Link>
          </nav>
          <div className="mt-4">
            <Link
              href="/packages"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center rounded-full bg-[#B86B35] px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-white"
            >
              Explore &amp; Book Packages
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
