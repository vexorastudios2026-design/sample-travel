import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  Globe2,
  Headphones,
  ShieldCheck,
  Star,
} from "lucide-react";
import { DestinationCard } from "@/components/DestinationCard";
import { HeroSearchBar } from "@/components/HeroSearchBar";
import { NewsletterForm } from "@/components/NewsletterForm";
import { PackageCard } from "@/components/PackageCard";
import { listDestinations, listPackages } from "@/lib/db";
import { DEMO_REVIEWS } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const allDestinations = listDestinations();
  const featuredDestinations = allDestinations.filter((d) => d.featured).slice(0, 6);
  const allPackages = listPackages();
  const popularPackages = allPackages.filter((p) => p.is_popular).slice(0, 6);
  const indiaPackages = allPackages.filter((p) => p.region === "INDIA").slice(0, 3);
  const intlPackages = allPackages.filter((p) => p.region === "INTERNATIONAL").slice(0, 3);

  return (
    <div className="bg-[#FAF8F4]">
      {/* CINEMATIC HERO */}
      <section className="relative min-h-[70vh] sm:min-h-[82vh] flex items-end overflow-hidden bg-[#0F2A2E]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero.jpg"
          alt="Calm alpine lake framed by golden-hour mountain peaks"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#091C1F]/92 via-[#091C1F]/40 to-[#091C1F]/25" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-10 sm:pb-20">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0F2A2E]/50 backdrop-blur-sm px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E5B88E]">
              <span>Explore More. Travel Better.</span>
            </span>

            <h1 className="mt-4 sm:mt-5 font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.025em] leading-[1.1] text-[#FAF8F4]">
              Your Next Adventure Starts Here.
            </h1>

            <p className="mt-3.5 sm:mt-5 max-w-xl text-sm sm:text-lg leading-relaxed text-[#EAE3D5]">
              Thoughtfully paced journeys across India and international coastlines, complete
              with transparent INR &amp; AED pricing estimates and seamless direct booking.
            </p>
          </div>

          <div className="mt-6 sm:mt-11">
            <HeroSearchBar destinations={allDestinations} />
            <p className="mt-3 text-[11px] text-[#DCE2E3]/85">
              Demo Showcase: Switch between ₹ INR and د.إ AED anytime in the header to update
              all package and checkout estimates.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURED DESTINATIONS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
              Curated Geography
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#0F2A2E]">
              Featured Destinations
            </h2>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F2A2E] border-b border-[#0F2A2E] pb-1 hover:text-[#B86B35] hover:border-[#B86B35] transition-colors self-start sm:self-auto"
          >
            <span>All 11 Destinations</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDestinations.map((dest) => (
            <DestinationCard key={dest.slug} destination={dest} />
          ))}
        </div>
      </section>

      {/* POPULAR TRAVEL PACKAGES */}
      <section className="border-y border-[#DFD7C8] bg-[#F1ECE2]/65 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
                Sample Itineraries • Demo Data
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#0F2A2E]">
                Popular Travel Packages
              </h2>
            </div>
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F2A2E] border-b border-[#0F2A2E] pb-1 hover:text-[#B86B35] hover:border-[#B86B35] transition-colors self-start sm:self-auto"
            >
              <span>Browse All {allPackages.length} Packages</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularPackages.map((pkg) => (
              <PackageCard key={pkg.slug} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* INDIA & INTERNATIONAL SPLIT SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 space-y-20">
        {/* India Collection */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
                Domestic Collection
              </p>
              <h2 className="mt-2 font-display text-4xl font-medium text-[#0F2A2E]">
                Handpicked India Escapes
              </h2>
              <p className="mt-2 text-sm text-[#4F6468] max-w-xl">
                From Kashmir houseboats and Kerala backwaters to Manali cedar valleys, Jaipur
                palaces, Shimla ridges, and quiet South Goa coves.
              </p>
            </div>
            <Link
              href="/packages?region=INDIA"
              className="inline-flex items-center gap-2 rounded-full border border-[#0F2A2E] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F2A2E] hover:bg-[#0F2A2E] hover:text-[#FAF8F4] transition-colors self-start sm:self-auto"
            >
              <span>Explore India</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {indiaPackages.map((pkg) => (
              <PackageCard key={pkg.slug} pkg={pkg} />
            ))}
          </div>
        </div>

        {/* International Collection */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
                International Collection
              </p>
              <h2 className="mt-2 font-display text-4xl font-medium text-[#0F2A2E]">
                Signature International Journeys
              </h2>
              <p className="mt-2 text-sm text-[#4F6468] max-w-xl">
                Overwater villas in the Maldives, Dubai skyline &amp; desert twilight, Bali
                terraces, Krabi karst cliffs, and Singapore garden nights.
              </p>
            </div>
            <Link
              href="/packages?region=INTERNATIONAL"
              className="inline-flex items-center gap-2 rounded-full border border-[#0F2A2E] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F2A2E] hover:bg-[#0F2A2E] hover:text-[#FAF8F4] transition-colors self-start sm:self-auto"
            >
              <span>Explore International</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {intlPackages.map((pkg) => (
              <PackageCard key={pkg.slug} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="border-t border-[#DFD7C8] bg-[#0F2A2E] text-[#FAF8F4] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D59563]">
              The SAMPLE TRAVEL Difference
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-medium leading-tight">
              Built for trust, clarity, and effortless holiday planning.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Globe2,
                title: "Dual-Currency Clarity",
                desc: "Seamless switching between INR (₹) and AED (د.إ) backed by stored base currencies and explicit demo estimate labels.",
              },
              {
                icon: ShieldCheck,
                title: "Server-Verified Bookings",
                desc: "Prices are recalculated server-side on checkout, with a payment-ready gateway architecture that never touches card or OTP data.",
              },
              {
                icon: Compass,
                title: "Thoughtfully Paced Stays",
                desc: "Hand-picked boutique hotels, houseboats, private transfers, and realistic daily rhythms designed without rushed checklists.",
              },
              {
                icon: Headphones,
                title: "Agency Operations Ready",
                desc: "Includes a protected admin console for packages, pricing, availability, bookings, payments, and contact enquiries.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#23484E] bg-[#143439]/80 p-6 transition-colors hover:border-[#D59563]/60"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1E474D] text-[#D59563] mb-5">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-2xl font-medium text-[#FAF8F4]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#BCCACB]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DEMO CUSTOMER REVIEWS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD7C8] bg-[#F1ECE2] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B86B35]">
              <BadgeCheck className="h-3.5 w-3.5" />
              <span>Demo Content — Illustrative Personas</span>
            </div>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-medium text-[#0F2A2E]">
              Traveller Reflections
            </h2>
          </div>
          <p className="text-xs text-[#4F6468] max-w-sm">
            These review cards are clearly marked placeholder examples showing layout and
            structure. Replace with verified client reviews before launching live.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_REVIEWS.map((review) => (
            <blockquote
              key={review.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DFD7C8] bg-white p-7"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-0.5 text-[#B86B35]" aria-label="Sample 5 star placeholder">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="rounded-sm bg-[#F1ECE2] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#4F6468]">
                    Demo Content
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#2D4245]">&ldquo;{review.quote}&rdquo;</p>
              </div>
              <footer className="mt-6 pt-4 border-t border-[#ECE5D9]">
                <div className="text-sm font-semibold text-[#0F2A2E]">{review.name}</div>
                <div className="text-xs text-[#6B7F83] mt-0.5">
                  {review.route} · {review.tripLabel}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
        <div className="rounded-3xl bg-[#0F2A2E] px-6 py-14 sm:px-12 sm:py-16 text-center text-[#FAF8F4] border border-[#1E454B]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D59563]">
            Seasonal Dispatch
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium max-w-2xl mx-auto">
            Receive curated routes, seasonal windows &amp; sample offers.
          </h2>
          <p className="mt-3 text-sm text-[#BCCACB] max-w-md mx-auto mb-8">
            Demo subscription form stores addresses in the local database preview — no real
            marketing emails are sent.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
