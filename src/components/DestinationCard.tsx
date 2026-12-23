import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PriceDisplay } from "./PriceDisplay";
import type { Destination } from "@/lib/types";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      href={`/packages?destination=${destination.slug}`}
      className="group relative flex aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DFD7C8] bg-[#0F2A2E]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={destination.hero_image}
        alt={`${destination.name}, ${destination.country}`}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E21]/90 via-[#0B1E21]/28 to-transparent transition-opacity duration-500" />
      <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
        <span className="rounded-full bg-[#FAF8F4]/90 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0F2A2E]">
          {destination.region === "INDIA" ? "India" : destination.country}
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#FAF8F4] leading-none">
            {destination.name}
          </h3>
          <p className="mt-1.5 text-xs text-[#E4DDD0] line-clamp-1 max-w-[230px]">
            {destination.tagline}
          </p>
          {destination.starting_price_base && destination.starting_currency ? (
            <div className="mt-2.5 text-[11px] text-[#E5B88E] flex items-center gap-1">
              <span>From</span>
              <PriceDisplay
                amount={destination.starting_price_base}
                baseCurrency={destination.starting_currency}
                className="font-semibold text-[#FAF8F4]"
              />
            </div>
          ) : null}
        </div>
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FAF8F4]/40 bg-[#FAF8F4]/10 text-[#FAF8F4] backdrop-blur-xs transition-all duration-300 group-hover:bg-[#B86B35] group-hover:border-[#B86B35]">
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
