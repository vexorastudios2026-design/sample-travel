import { CheckoutFlow } from "@/components/CheckoutFlow";
import { listPackages } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Booking Checkout",
  description: "Direct booking checkout with live INR/AED pricing and demo payment verification.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{
    package?: string;
    date?: string;
    adults?: string;
    children?: string;
    rooms?: string;
  }>;
}) {
  const sp = await searchParams;
  const packages = listPackages();

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
            Direct Booking • Demo Sandbox Mode
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#0F2A2E]">
            Booking Checkout
          </h1>
          <p className="mt-2 text-sm text-[#4F6468]">
            Complete your sample booking in five clear steps. No real payment credentials are
            requested or charged.
          </p>
        </header>

        <CheckoutFlow
          packages={packages}
          initialPackageSlug={sp.package}
          initialDate={sp.date}
          initialAdults={sp.adults ? Number(sp.adults) : undefined}
          initialChildren={sp.children ? Number(sp.children) : undefined}
          initialRooms={sp.rooms ? Number(sp.rooms) : undefined}
        />
      </div>
    </div>
  );
}
