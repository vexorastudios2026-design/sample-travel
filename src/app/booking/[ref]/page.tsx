import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { BookingReceiptClient } from "@/components/BookingReceiptClient";
import { getBookingByRef } from "@/lib/db";
import {
  decodeReceiptSnapshot,
  DEMO_RECEIPT_COOKIE_NAME,
} from "@/lib/demo-receipt-cookie";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const metadata = {
  title: "Booking Confirmation",
};

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  let record = getBookingByRef(ref);
  if (!record) {
    const store = await cookies();
    record = decodeReceiptSnapshot(store.get(DEMO_RECEIPT_COOKIE_NAME)?.value, ref);
  }
  if (!record) {
    notFound();
  }

  return (
    <div className="bg-[#FAF8F4] py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <BookingReceiptClient booking={record.booking} payments={record.payments} />
    </div>
  );
}
