export const metadata = {
  title: "Cancellation & Refund Policy (Demo Template)",
};

export default function CancellationPolicyPage() {
  return (
    <article className="bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-xl border border-[#E5C597] bg-[#FFF8EB] px-4 py-3 text-xs text-[#8C5613]">
          <strong>DEMO TEMPLATE NOTICE:</strong> This sample Cancellation &amp; Refund Policy
          is a placeholder template. Actual supplier cancellation windows and refund timelines
          must be defined by the business before launch.
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#0F2A2E]">
          Cancellation &amp; Refund Policy
        </h1>
        <p className="text-xs text-[#6B7F83]">Last Updated: Demo Template Edition</p>

        <div className="overflow-x-auto rounded-2xl border border-[#DFD7C8] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1ECE2] text-[11px] uppercase tracking-[0.12em] text-[#0F2A2E]">
              <tr>
                <th className="px-5 py-3">Notice Before Departure</th>
                <th className="px-5 py-3">Illustrative Refund Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE5D9] text-[#384D50]">
              <tr>
                <td className="px-5 py-3.5">30+ days prior to departure</td>
                <td className="px-5 py-3.5">85% (less non-refundable deposits — sample)</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5">15 – 29 days prior to departure</td>
                <td className="px-5 py-3.5">50% (sample policy)</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5">7 – 14 days prior to departure</td>
                <td className="px-5 py-3.5">25% (sample policy)</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5">Less than 7 days / No-show</td>
                <td className="px-5 py-3.5">Non-refundable (sample policy)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-sm leading-relaxed text-[#4F6468]">
          In live deployments, refunds are issued solely back to the original payment method
          within the payment gateway&apos;s standard settlement cycle (typically 5–10 business
          days). No real funds are transacted in DEMO PAYMENT MODE.
        </p>
      </div>
    </article>
  );
}
