import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { getExchangeRateLabel } from "@/lib/currency";
import { getWhatsAppUrl, PLACEHOLDER_CONTACT } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="bg-[#0F2A2E] text-[#E6DFD1] border-t border-[#1C4248]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-[#21454B]">
          {/* Brand column */}
          <div className="space-y-4">
            <BrandLogo tone="light" showTagline />
            <p className="text-sm leading-relaxed text-[#B9C7C9] max-w-xs">
              Curated journeys across India and international horizons. Built as a complete
              agency-grade demo travel booking platform.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2C555B] bg-[#15353A] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-[#E5B88E]">
              <span>Demo Brand • Sample Data</span>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D59563] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C8D3D5]">
              <li>
                <Link href="/destinations" className="hover:text-white transition-colors">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-white transition-colors">
                  All Travel Packages
                </Link>
              </li>
              <li>
                <Link href="/packages?region=INDIA" className="hover:text-white transition-colors">
                  India Escapes
                </Link>
              </li>
              <li>
                <Link
                  href="/packages?region=INTERNATIONAL"
                  className="hover:text-white transition-colors"
                >
                  International Journeys
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Portal */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D59563] mb-4">
              Policies &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C8D3D5]">
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy (Demo Template)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions (Demo Template)
                </Link>
              </li>
              <li>
                <Link href="/cancellation-policy" className="hover:text-white transition-colors">
                  Cancellation &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Enquiries
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Admin Dashboard Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Placeholder contact */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D59563] mb-4">
              Placeholder Contact Desk
            </h3>
            <ul className="space-y-3 text-sm text-[#C8D3D5]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#D59563] mt-0.5 shrink-0" />
                <span>{PLACEHOLDER_CONTACT.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#D59563] shrink-0" />
                <a
                  href={`mailto:${PLACEHOLDER_CONTACT.email}`}
                  className="hover:text-white transition-colors"
                >
                  {PLACEHOLDER_CONTACT.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#D59563] shrink-0" />
                <span className="tabular-nums">{PLACEHOLDER_CONTACT.phoneDisplay}</span>
              </li>
              <li className="pt-1">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#2C555B] bg-[#163B41] px-3.5 py-2 text-xs font-medium text-[#FAF8F4] hover:border-[#D59563] transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#D59563]" />
                  <span>WhatsApp Demo Desk</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BB0B3]">
          <p>
            © {new Date().getFullYear()} SAMPLE TRAVEL (Demo Website). No real bookings,
            payments, or business details are represented.
          </p>
          <p className="tabular-nums">
            Supported Currencies: INR (₹) &amp; AED (د.إ) · Demo Rate: {getExchangeRateLabel()}
          </p>
        </div>
      </div>
    </footer>
  );
}
