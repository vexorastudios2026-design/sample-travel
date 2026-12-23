"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      // Use a full navigation so the browser always sends the newly set httpOnly cookie
      // and bypasses any cached redirect from the unauthenticated /admin route.
      window.location.assign("/admin");
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F2A2E] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo tone="light" showTagline />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#2C555B] bg-[#15353A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E5B88E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Protected Operations Console</span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DFD7C8] bg-[#FAF8F4] p-7 sm:p-8 shadow-2xl space-y-5"
        >
          <div>
            <h1 className="font-display text-3xl font-medium text-[#0F2A2E]">Admin Sign In</h1>
            <p className="mt-1 text-xs text-[#4F6468]">
              Server-side authenticated session using hashed passwords &amp; httpOnly cookies.
            </p>
          </div>

          {error ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#E6B3A3] bg-[#FDF1ED] px-3.5 py-2.5 text-xs text-[#8F3519]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gmail.com"
                autoComplete="username"
                className="w-full rounded-xl border border-[#DFD7C8] bg-white px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                className="w-full rounded-xl border border-[#DFD7C8] bg-white px-4 py-3 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer flex w-full items-center justify-center gap-2 rounded-full bg-[#0F2A2E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#B86B35] transition-colors disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{loading ? "Authenticating..." : "Sign In to Dashboard"}</span>
          </button>

          <div className="rounded-xl border border-[#E5DDD0] bg-[#F1ECE2] p-3.5 text-[11px] text-[#3F5457] space-y-1">
            <div className="font-semibold uppercase tracking-[0.08em] text-[#0F2A2E]">
              Local Demo Seed Credentials
            </div>
            <div>
              Email: <code className="font-mono text-[#0F2A2E]">admin@gmail.com</code>
            </div>
            <div>
              Password: <code className="font-mono text-[#0F2A2E]">admin123</code>
            </div>
            <p className="text-[10px] text-[#6B7F83] pt-0.5">
              Override via <code>DEMO_ADMIN_EMAIL</code> / <code>DEMO_ADMIN_PASSWORD</code> env
              vars before production deployment.
            </p>
          </div>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#C8D3D5] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to SAMPLE TRAVEL Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
