import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getDb } from "./db";
import type { AdminUser } from "./types";

export const SESSION_COOKIE_NAME = "st_admin_session";
const SESSION_TTL_HOURS = 12;

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createAdminSession(userId: number): { token: string; expiresAt: Date } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);

  db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  db.prepare("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)").run(
    userId,
    tokenHash,
    expiresAt.toISOString()
  );

  return { token, expiresAt };
}

export function destroyAdminSession(token: string | undefined) {
  if (!token) return;
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashSessionToken(token));
}

export function getAdminUserByToken(token: string | undefined): AdminUser | null {
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT u.id, u.email, u.full_name, u.role
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
        AND s.expires_at > datetime('now')
        AND u.role = 'admin'
      LIMIT 1
    `
    )
    .get(hashSessionToken(token)) as AdminUser | undefined;

  if (!row) return null;
  return {
    id: Number(row.id),
    email: String(row.email),
    full_name: String(row.full_name),
    role: row.role,
  };
}

export async function getServerAdminSession(): Promise<AdminUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return getAdminUserByToken(token);
}

export function getAdminFromRequest(req: NextRequest): AdminUser | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return getAdminUserByToken(token);
}

export function shouldUseSecureCookie(req: Request): boolean {
  if (process.env.FORCE_SECURE_COOKIES === "true") return true;
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) return forwardedProto.split(",")[0].trim() === "https";
  return req.url.startsWith("https://");
}
