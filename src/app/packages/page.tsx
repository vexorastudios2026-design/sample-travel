import { PackagesBrowser } from "@/components/PackagesBrowser";
import { listDestinations, listPackages } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Travel Packages",
  description: "Browse curated sample holiday packages across India and international destinations.",
};

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; destination?: string; search?: string }>;
}) {
  const sp = await searchParams;
  const packages = listPackages();
  const destinations = listDestinations();

  return (
    <div className="bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
            Holiday Collection • Demo Data
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl font-medium text-[#0F2A2E] leading-[1.06]">
            All Travel Packages
          </h1>
          <p className="mt-4 text-base text-[#4F6468] leading-relaxed">
            Every package displays live converted pricing based on your selected header
            currency (INR or AED). Base currency amounts are preserved accurately in the
            database.
          </p>
        </header>

        <PackagesBrowser
          packages={packages}
          destinations={destinations}
          initialRegion={sp.region}
          initialDestination={sp.destination}
          initialSearch={sp.search}
        />
      </div>
    </div>
  );
}
