"use client";

import React, { useEffect, useState } from "react";

const LOADER_KEY = "st_intro_seen";

export function PageLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(LOADER_KEY) === "1";
    } catch {
      seen = false;
    }

    const fadeDelay = seen ? 180 : 650;
    const hideDelay = fadeDelay + 350;

    const fadeTimer = window.setTimeout(() => {
      setFading(true);
      try {
        window.sessionStorage.setItem(LOADER_KEY, "1");
      } catch {
        // ignore storage errors
      }
    }, fadeDelay);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, hideDelay);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading SAMPLE TRAVEL"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0F2A2E] text-[#FAF8F4] transition-opacity duration-300 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-11 w-11">
          <div className="absolute inset-0 rounded-full border-2 border-[#2A5056]" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#D59563] animate-spin" />
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold tracking-[0.22em] uppercase">
            SAMPLE TRAVEL
          </div>
          <div className="mt-1 text-[11px] text-[#C8D3D5]">
            Explore More. Travel Better.
          </div>
        </div>
      </div>
    </div>
  );
}
