export const metadata = {
  title: "Terms & Conditions (Demo Template)",
};

export default function TermsPage() {
  return (
    <article className="bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-xl border border-[#E5C597] bg-[#FFF8EB] px-4 py-3 text-xs text-[#8C5613]">
          <strong>DEMO TEMPLATE NOTICE:</strong> These Terms &amp; Conditions are illustrative
          placeholder wording for demonstration only and must be reviewed and approved by
          qualified legal counsel prior to production launch.
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#0F2A2E]">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs text-[#6B7F83]">Last Updated: Demo Template Edition</p>

        <section className="space-y-4 text-sm leading-relaxed text-[#384D50]">
          <h2 className="font-display text-2xl font-medium text-[#0F2A2E] pt-2">
            1. Demo Nature of Services
          </h2>
          <p>
            No real hotel inventory, airline tickets, ground transfers, or financial charges
            are executed through SAMPLE TRAVEL. All bookings created here are sandbox records.
          </p>

          <h2 className="font-display text-2xl font-medium text-[#0F2A2E] pt-2">
            2. Pricing &amp; Dual-Currency Estimates
          </h2>
          <p>
            Every package retains a stored base currency (INR or AED). Converted prices use a
            clearly labelled demo exchange rate and are indicative estimates until confirmed in
            writing by an authorized travel agency.
          </p>

          <h2 className="font-display text-2xl font-medium text-[#0F2A2E] pt-2">
            3. Booking Confirmation
          </h2>
          <p>
            In live operation, bookings are confirmed only after server-verified payment
            receipt and supplier availability confirmation. Passport validity, visas, and
            travel insurance remain the traveller&apos;s responsibility.
          </p>
        </section>
      </div>
    </article>
  );
}
