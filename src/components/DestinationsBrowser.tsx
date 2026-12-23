"use client";

import React, { useMemo, useState } from "react";
import { DestinationCard } from "./DestinationCard";
import type { Destination } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DestinationsBrowser({
  destinations,
}: {
  destinations: Destination[];
}) {
  const [region, setRegion] = useState<"ALL" | "INDIA" | "INTERNATIONAL">("ALL");

  const filtered = useMemo(() => {
    if (region === "ALL") return destinations;
    return destinations.filter((d) => d.region === region);
  }, [destinations, region]);

  const counts = {
    ALL: destinations.length,
    INDIA: destinations.filter((d) => d.region === "INDIA").length,
    INTERNATIONAL: destinations.filter((d) => d.region === "INTERNATIONAL").length,
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5 mb-10">
        {(
          [
            { key: "ALL", label: `All Destinations (${counts.ALL})` },
            { key: "INDIA", label: `India (${counts.INDIA})` },
            { key: "INTERNATIONAL", label: `International (${counts.INTERNATIONAL})` },
          ] as const
        ).map((tab) => {
          const active = region === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRegion(tab.key)}
              className={cn(
                "cursor-pointer rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors",
                active
                  ? "bg-[#0F2A2E] text-[#FAF8F4]"
                  : "border border-[#DFD7C8] bg-white text-[#4F6468] hover:border-[#0F2A2E] hover:text-[#0F2A2E]"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((dest) => (
          <div key={dest.slug} className="flex flex-col">
            <DestinationCard destination={dest} />
            <div className="mt-3 px-1">
              <p className="text-xs text-[#4F6468] leading-relaxed">{dest.description}</p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#6B7F83]">
                <span>
                  <strong className="text-[#0F2A2E]">Best Season:</strong> {dest.best_season}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
