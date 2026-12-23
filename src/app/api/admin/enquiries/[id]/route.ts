import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest } from "@/lib/auth";
import { updateEnquiryStatus } from "@/lib/db";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  status: z.enum(["NEW", "REPLIED", "CLOSED"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const enquiryId = Number(id);
  if (!Number.isInteger(enquiryId) || enquiryId <= 0) {
    return NextResponse.json({ error: "Invalid enquiry ID." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
  }

  const ok = updateEnquiryStatus(enquiryId, parsed.data.status);
  if (!ok) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
