import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getDb } from "./db";
import type { AdminUser } from "./types";

export const SESSION_COOKIE_NAME = "st_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

interface SessionPayload {
  id: number;
  email: string;
  full_name: string;
  role: "admin";
  exp: number;
  jti: string;
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  // Stable deterministic fallback derived from server-only env vars so every
  // serverless instance (e.g. Vercel Fluid Compute) verifies the same HMAC signature.
  const seed = [
    "sample-travel-v1",
    process.env.DEMO_ADMIN_EMAIL || "admin@gmail.com",
    process.env.DEMO_ADMIN_PASSWORD || "admin123",
    process.env.VERCEL_PROJECT_ID || "local-dev",
  ].join(":");
  return crypto.createHash("sha256").update(seed).digest("hex");
}

function signPayload(encoded: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createAdminSession(user: {
  id: number;
  email: string;
  full_name: string;
}): { token: string; expiresAt: Date } {
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const jti = crypto.randomBytes(16).toString("hex");
  const payload: SessionPayload = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: "admin",
    exp: expiresAt.getTime(),
    jti,
  };

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  const token = `${encoded}.${sig}`;

  // Also record locally for single-instance audit/revocation (best effort on serverless)
  try {
    const db = getDb();
    db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(String(Date.now()));
    db.prepare("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)").run(
      user.id,
      hashSessionToken(token),
      String(expiresAt.getTime())
    );
  } catch {
    // Non-fatal on ephemeral serverless environments
  }

  return { token, expiresAt };
}

export function destroyAdminSession(token: string | undefined) {
  if (!token) return;
  try {
    const db = getDb();
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashSessionToken(token));
  } catch {
    // Non-fatal on ephemeral serverless environments
  }
}

export function getAdminUserByToken(token: string | undefined): AdminUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded);
  if (!safeCompare(providedSig, expectedSig)) return null;

  let payload: SessionPayload;
  try {
    const raw = Buffer.from(encoded, "base64url").toString("utf8");
    payload = JSON.parse(raw) as SessionPayload;
  } catch {
    return null;
  }

  if (
    !payload ||
    payload.role !== "admin" ||
    typeof payload.exp !== "number" ||
    Date.now() > payload.exp ||
    !payload.email
  ) {
    return null;
  }

  return {
    id: Number(payload.id) || 1,
    email: String(payload.email),
    full_name: String(payload.full_name || "Demo Operations Manager"),
    role: "admin",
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
  if (process.env.VERCEL === "1" || process.env.VERCEL === "true") return true;
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) return forwardedProto.split(",")[0].trim() === "https";
  return req.url.startsWith("https://");
}
