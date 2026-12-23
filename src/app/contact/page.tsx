import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { listDestinations } from "@/lib/db";
import { getWhatsAppUrl, PLACEHOLDER_CONTACT } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description: "Contact the SAMPLE TRAVEL demo desk via enquiry form, email, or WhatsApp placeholder.",
};

export default function ContactPage() {
  const destinations = listDestinations().map((d) => d.name);

  return (
    <div className="bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B86B35]">
            Contact Desk • Placeholder Business Details
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl font-medium text-[#0F2A2E]">
            Plan a Journey With Us
          </h1>
          <p className="mt-3 text-base text-[#4F6468]">
            All phone numbers, emails, and office addresses shown below are strictly
            placeholder values for demo purposes.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-[#0F2A2E] text-[#FAF8F4] p-7 space-y-5">
              <h2 className="font-display text-2xl font-medium">Demo Travel Desk</h2>
              <ul className="space-y-4 text-sm text-[#D5E0E2]">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#D59563] mt-1 shrink-0" />
                  <span>{PLACEHOLDER_CONTACT.address}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#D59563] shrink-0" />
                  <a href={`mailto:${PLACEHOLDER_CONTACT.email}`} className="hover:text-white">
                    {PLACEHOLDER_CONTACT.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#D59563] shrink-0" />
                  <span className="tabular-nums">{PLACEHOLDER_CONTACT.phoneDisplay}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-[#D59563] shrink-0" />
                  <span>{PLACEHOLDER_CONTACT.hours}</span>
                </li>
              </ul>

              <div className="pt-3 flex flex-col sm:flex-row gap-3">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2E6F5E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#24594B] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp (Demo)</span>
                </a>
                <a
                  href={`mailto:${PLACEHOLDER_CONTACT.email}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#3C666C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FAF8F4] hover:border-[#D59563] transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email Desk</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm destinations={destinations} />
          </div>
        </div>
      </div>
    </div>
  );
}
