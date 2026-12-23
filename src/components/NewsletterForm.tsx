"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please enter a valid email address.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Subscribed to demo dispatches.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Unable to subscribe right now. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address for travel updates"
          className="flex-1 rounded-full border border-[#2F575D] bg-[#16383D] px-5 py-3.5 text-sm text-[#FAF8F4] placeholder:text-[#8EA4A7] focus:border-[#D59563] focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#B86B35] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#9C5728] disabled:opacity-60"
        >
          <span>{status === "loading" ? "Saving..." : "Subscribe"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {status === "success" ? (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#A3D2C3]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{feedback}</span>
        </p>
      ) : null}
      {status === "error" ? (
        <p className="mt-3 text-center text-xs text-[#F2A68D]">{feedback}</p>
      ) : null}
    </form>
  );
}
