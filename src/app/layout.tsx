import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { CURRENCY_COOKIE_NAME, isValidCurrency } from "@/lib/currency";
import type { CurrencyCode } from "@/lib/types";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SAMPLE TRAVEL — Explore More. Travel Better.",
    template: "%s | SAMPLE TRAVEL",
  },
  description:
    "Agency-grade demo travel packages & holiday booking platform featuring India & International escapes, live INR/AED currency conversion, direct booking checkout, and admin operations dashboard.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(CURRENCY_COOKIE_NAME)?.value;
  const initialCurrency: CurrencyCode = isValidCurrency(cookieVal) ? cookieVal : "INR";

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F4] text-[#132528]">
        <CurrencyProvider initialCurrency={initialCurrency}>
          <DemoBanner />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </CurrencyProvider>
      </body>
    </html>
  );
}
