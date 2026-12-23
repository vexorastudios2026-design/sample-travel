import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { PriceDisplay } from "./PriceDisplay";
import type { TravelPackage } from "@/lib/types";

export function PackageCard({ pkg }: { pkg: TravelPackage }) {
  const coverImage = pkg.gallery[0] || "/images/kashmir.jpg";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#DFD7C8] bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_18px_45px_-22px_rgba(15,42,46,0.28)]">
      <Link
        href={`/packages/${pkg.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE7DC]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverImage}
          alt={pkg.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2A2E]/60 via-transparent to-transparent" />
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#FAF8F4]/92 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0F2A2E]">
            {pkg.region === "INDIA" ? "India" : "International"}
          </span>
          <span className="rounded-full bg-[#0F2A2E]/82 backdrop-blur-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F1ECE2]">
            Demo Data
          </span>
        </div>
        <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-[#FAF8F4]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <MapPin className="h-3.5 w-3.5 text-[#E5B88E]" />
            {pkg.destination_name}, {pkg.country}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/35 backdrop-blur-xs px-2.5 py-0.5 text-[11px]">
            <Calendar className="h-3 w-3" />
            {pkg.duration_nights}N / {pkg.duration_days}D
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {pkg.category_tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B86B35]"
            >
              {tag}
            </span>
          ))}
        </div>

        <Link href={`/packages/${pkg.slug}`} className="group/title">
          <h3 className="font-display text-2xl font-medium leading-snug text-[#0F2A2E] group-hover/title:text-[#B86B35] transition-colors">
            {pkg.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-[#4F6468] line-clamp-2 flex-1">
          {pkg.short_description}
        </p>

        <div className="mt-5 pt-4 border-t border-[#ECE5D9] flex items-end justify-between gap-3">
          <div>
            <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6B7F83]">
              Starting per adult
            </span>
            <PriceDisplay
              amount={pkg.adult_price_base}
              baseCurrency={pkg.base_currency}
              className="text-xl font-semibold text-[#0F2A2E]"
              showBaseNote
            />
          </div>

          <Link
            href={`/packages/${pkg.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2A2E] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#FAF8F4] transition-colors hover:bg-[#B86B35] shrink-0"
          >
            <span>View</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
