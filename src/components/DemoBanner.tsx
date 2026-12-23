import { getExchangeRateLabel } from "@/lib/currency";

export function DemoBanner() {
  return (
    <div className="no-print bg-[#0F2A2E] text-[#E9E2D4] border-b border-[#1E3F44] text-[11px] tracking-[0.04em]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-sm bg-[#B86B35] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white">
            Demo Preview
          </span>
          <span className="hidden sm:inline">
            Packages, reviews, bookings &amp; payments use clearly labelled DEMO DATA.
          </span>
          <span className="sm:hidden">Agency demo — sample data &amp; sandbox checkout.</span>
        </div>
        <div className="text-[11px] text-[#C8D3D5] tabular-nums">
          Demo FX: {getExchangeRateLabel()} (Estimates)
        </div>
      </div>
    </div>
  );
}
