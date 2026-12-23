import Link from "next/link";
import { ArrowRight, Compass, Globe2, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "About Us",
  description: "About SAMPLE TRAVEL — demo brand story, philosophy, and architecture showcase.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex rounded-full bg-[#F1ECE2] border border-[#DFD7C8] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B86B35]">
              Demo Brand Identity • Sample Story
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-medium text-[#0F2A2E] leading-[1.06]">
              Explore More. Travel Better.
            </h1>
            <p className="text-base leading-relaxed text-[#4F6468]">
              <strong>SAMPLE TRAVEL</strong> is a fictional agency-grade holiday booking
              brand created strictly for demonstrating a complete, modern travel platform to
              prospective travel businesses.
            </p>
            <p className="text-sm leading-relaxed text-[#4F6468]">
              Every destination, package, INR/AED currency conversion, customer review card,
              and sandbox payment flow mirrors a real-world hospitality brand — while keeping
              every sample record transparently marked as <strong>DEMO DATA</strong>.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F2A2E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#B86B35] transition-colors"
              >
                <span>Browse Sample Packages</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#0F2A2E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#0F2A2E] hover:bg-[#F1ECE2] transition-colors"
              >
                <span>Contact Demo Desk</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[#DFD7C8]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kashmir.jpg"
                alt="Kashmir Dal Lake sunrise"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[#DFD7C8] mt-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/jaipur.jpg"
                alt="Jaipur sandstone palace courtyard"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Pillars */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Compass,
              title: "Curated Pacing",
              desc: "Itineraries structured around boutique stays, calm mornings, and authentic local experiences rather than rushed checklists.",
            },
            {
              icon: Globe2,
              title: "India & UAE Ready",
              desc: "Native dual-currency support for INR (₹) and AED (د.إ) with stored base currencies and clear exchange rate disclosure.",
            },
            {
              icon: ShieldCheck,
              title: "Security First",
              desc: "Zero sensitive card/OTP handling, server-side price recalculation, revocable admin sessions, and protected CRUD APIs.",
            },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-2xl border border-[#DFD7C8] bg-white p-7">
                <Icon className="h-6 w-6 text-[#B86B35] mb-4" />
                <h2 className="font-display text-2xl font-medium text-[#0F2A2E]">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4F6468]">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
