import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Navbar } from "@/components/Navbar";
import { PageLoader } from "@/components/PageLoader";
import { CURRENCY_COOKIE_NAME, isValidCurrency } from "@/lib/currency";
import type { CurrencyCode } from "@/lib/types";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0F2A2E",
};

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
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FAF8F4] text-[#132528] font-sans">
        <PageLoader />
        <CurrencyProvider initialCurrency={initialCurrency}>
          <DemoBanner />
          <Navbar />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <Footer />
          <MobileBottomNav />
        </CurrencyProvider>
      </body>
    </html>
  );
}
