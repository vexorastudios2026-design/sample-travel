export const metadata = {
  title: "Privacy Policy (Demo Template)",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-xl border border-[#E5C597] bg-[#FFF8EB] px-4 py-3 text-xs text-[#8C5613]">
          <strong>DEMO TEMPLATE NOTICE:</strong> This sample Privacy Policy is a placeholder
          template for client presentation. It requires legal, business-specific, and
          jurisdiction-appropriate review (e.g., India DPDP Act / UAE PDPL) before launch.
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#0F2A2E]">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#6B7F83]">Last Updated: Demo Template Edition</p>

        <section className="space-y-4 text-sm leading-relaxed text-[#384D50]">
          <h2 className="font-display text-2xl font-medium text-[#0F2A2E] pt-2">
            1. Information We Collect
          </h2>
          <p>
            When submitting a booking request or enquiry, this demo application collects only
            basic trip coordination details: full name, email address, phone/WhatsApp number,
            chosen travel dates, guest counts, and optional special requirements.
          </p>

          <h2 className="font-display text-2xl font-medium text-[#0F2A2E] pt-2">
            2. Payment Data Protection
          </h2>
          <p>
            SAMPLE TRAVEL does <strong>not</strong> collect, transmit, or store credit/debit
            card numbers, CVVs, banking passwords, or OTPs. Production deployments should
            delegate payment capture exclusively to PCI-DSS compliant payment gateways.
          </p>

          <h2 className="font-display text-2xl font-medium text-[#0F2A2E] pt-2">
            3. Cookies &amp; Preferences
          </h2>
          <p>
            We use lightweight first-party cookies strictly to store your selected display
            currency (<code>INR</code> / <code>AED</code>) and secure <code>httpOnly</code>{" "}
            session tokens for authorized administrators.
          </p>

          <h2 className="font-display text-2xl font-medium text-[#0F2A2E] pt-2">
            4. Data Access &amp; Contact
          </h2>
          <p>
            To update or delete sample records during evaluation, use the protected admin
            dashboard or contact the placeholder desk at{" "}
            <code>hello@sampletravel.example</code>.
          </p>
        </section>
      </div>
    </article>
  );
}
