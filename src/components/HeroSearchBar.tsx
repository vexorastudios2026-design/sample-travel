"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Search, Users } from "lucide-react";
import type { Destination } from "@/lib/types";

export function HeroSearchBar({ destinations }: { destinations: Destination[] }) {
  const router = useRouter();
  const [destination, setDestination] = useState("all");
  const [date, setDate] = useState("");
  const [travellers, setTravellers] = useState("2");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination !== "all") params.set("destination", destination);
    if (date) params.set("date", date);
    if (travellers) params.set("travellers", travellers);
    router.push(`/packages${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="w-full max-w-4xl rounded-2xl sm:rounded-full border border-white/25 bg-[#FAF8F4]/95 p-2.5 sm:p-2 shadow-[0_24px_60px_-20px_rgba(9,25,28,0.45)] backdrop-blur-md"
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
        {/* Destination */}
        <label className="sm:col-span-4 flex items-center gap-3 px-4 py-2.5 sm:border-r border-[#DFD7C8] cursor-pointer">
          <MapPin className="h-4 w-4 text-[#B86B35] shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B7F83]">
              Destination
            </span>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#0F2A2E] focus:outline-none cursor-pointer truncate"
            >
              <option value="all">All destinations</option>
              <optgroup label="India">
                {destinations
                  .filter((d) => d.region === "INDIA")
                  .map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="International">
                {destinations
                  .filter((d) => d.region === "INTERNATIONAL")
                  .map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name} ({d.country})
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>
        </label>

        {/* Preferred Date */}
        <label className="sm:col-span-3 flex items-center gap-3 px-4 py-2.5 sm:border-r border-[#DFD7C8] cursor-pointer">
          <Calendar className="h-4 w-4 text-[#B86B35] shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B7F83]">
              Travel Date
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#0F2A2E] focus:outline-none cursor-pointer"
            />
          </div>
        </label>

        {/* Travellers */}
        <label className="sm:col-span-3 flex items-center gap-3 px-4 py-2.5 cursor-pointer">
          <Users className="h-4 w-4 text-[#B86B35] shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B7F83]">
              Travellers
            </span>
            <select
              value={travellers}
              onChange={(e) => setTravellers(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#0F2A2E] focus:outline-none cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <option key={n} value={String(n)}>
                  {n} {n === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>
        </label>

        {/* Search Button */}
        <div className="sm:col-span-2 px-1 sm:px-0">
          <button
            type="submit"
            className="cursor-pointer flex w-full items-center justify-center gap-2 rounded-full bg-[#0F2A2E] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF8F4] transition-colors hover:bg-[#B86B35]"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  );
}
