import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { generateEnquiryRef } from "@/lib/utils";
import { contactEnquirySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const parsed = contactEnquirySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your enquiry form fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, phone, destinationInterest, message } = parsed.data;
    const refNo = generateEnquiryRef();
    const db = getDb();
    db.prepare(
      `INSERT INTO enquiries (ref_no, full_name, email, phone, destination_interest, message, status)
       VALUES (?, ?, ?, ?, ?, ?, 'NEW')`
    ).run(refNo, fullName, email, phone || "", destinationInterest || "General Enquiry", message);

    return NextResponse.json(
      {
        refNo,
        message: "Demo enquiry recorded successfully. No real external email was sent.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json({ error: "Could not submit enquiry." }, { status: 500 });
  }
}
