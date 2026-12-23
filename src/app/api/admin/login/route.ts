import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSession,
  SESSION_COOKIE_NAME,
  shouldUseSecureCookie,
} from "@/lib/auth";
import { getDb, verifyPassword } from "@/lib/db";
import { adminLoginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const parsed = adminLoginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a valid email and password." },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare(
        "SELECT id, email, full_name, role, password_hash FROM users WHERE LOWER(email) = LOWER(?) AND role = 'admin' LIMIT 1"
      )
      .get(parsed.data.email) as
      | {
          id: number;
          email: string;
          full_name: string;
          role: "admin";
          password_hash: string;
        }
      | undefined;

    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = createAdminSession({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
    });
    const res = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: shouldUseSecureCookie(req),
      path: "/",
      expires: expiresAt,
    });

    return res;
  } catch (err) {
    console.error("POST /api/admin/login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
