import { DestinationsBrowser } from "@/components/DestinationsBrowser";
import { listDestinations } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explore Destinations",
  description: "Explore curated India and International travel destinations with SAMPLE TRAVEL.",
};

export default function DestinationsPage() {
  const destinations = listDestinations();

  return (
    <div className="bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
            Explore Destinations • Demo Portfolio
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl font-medium text-[#0F2A2E] leading-[1.06]">
            Eleven unforgettable places, paced for real rest.
          </h1>
          <p className="mt-4 text-base text-[#4F6468] leading-relaxed">
            Discover six iconic domestic escapes across India alongside five flagship
            international routes. Select any destination to view matching packages and live
            INR / AED estimates.
          </p>
        </header>

        <DestinationsBrowser destinations={destinations} />
      </div>
    </div>
  );
}
