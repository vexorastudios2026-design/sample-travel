"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm({ destinations }: { destinations: string[] }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [destinationInterest, setDestinationInterest] = useState("General Enquiry");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [refNo, setRefNo] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          destinationInterest,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please review your details and try again.");
        return;
      }
      setStatus("success");
      setRefNo(data.refNo || "");
      setFeedback(data.message || "Demo enquiry saved.");
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#DFD7C8] bg-white p-6 sm:p-8 space-y-5"
    >
      <div>
        <h2 className="font-display text-3xl font-medium text-[#0F2A2E]">
          Send an Enquiry
        </h2>
        <p className="text-xs text-[#6B7F83] mt-1">
          Demo form — saves securely to the admin dashboard enquiries tab. No external email
          is sent without configuring an email provider.
        </p>
      </div>

      {status === "success" ? (
        <div className="rounded-xl border border-[#B9DDD0] bg-[#EEF7F3] p-4 text-sm text-[#1F5144] flex items-start gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Enquiry Recorded ({refNo})</div>
            <p className="text-xs mt-0.5">{feedback}</p>
          </div>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="rounded-xl border border-[#E6B3A3] bg-[#FDF1ED] p-3 text-xs text-[#8F3519]">
          {feedback}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
            Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
            Phone / WhatsApp
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+00 000 000 0000"
            className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
            Destination Interest
          </label>
          <select
            value={destinationInterest}
            onChange={(e) => setDestinationInterest(e.target.value)}
            className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
          >
            <option value="General Enquiry">General Enquiry</option>
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0F2A2E] mb-1.5">
            Message *
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share preferred travel window, number of travellers, and destination ideas..."
            className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#0F2A2E] focus:border-[#0F2A2E] focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#B86B35] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#9C5728] transition-colors disabled:opacity-60"
      >
        <Send className="h-3.5 w-3.5" />
        <span>{status === "loading" ? "Sending..." : "Submit Demo Enquiry"}</span>
      </button>
    </form>
  );
}
