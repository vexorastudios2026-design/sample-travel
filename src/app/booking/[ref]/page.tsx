import { notFound } from "next/navigation";
import { BookingReceiptClient } from "@/components/BookingReceiptClient";
import { getBookingByRef } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Booking Confirmation",
};

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const record = getBookingByRef(ref);
  if (!record) {
    notFound();
  }

  return (
    <div className="bg-[#FAF8F4] py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <BookingReceiptClient booking={record.booking} payments={record.payments} />
    </div>
  );
}
