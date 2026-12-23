import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({
  tone = "dark",
  showTagline = false,
  className,
}: {
  tone?: "dark" | "light";
  showTagline?: boolean;
  className?: string;
}) {
  const textColor = tone === "light" ? "text-[#FAF8F4]" : "text-[#0F2A2E]";
  const subColor = tone === "light" ? "text-[#C8D3D5]" : "text-[#4F6468]";
  const accentColor = tone === "light" ? "#D59563" : "#B86B35";

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-3 group focus:outline-none", className)}
      aria-label="SAMPLE TRAVEL Home"
    >
      <span className="relative flex h-8 w-8 items-center justify-center shrink-0">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-8 w-8 transition-transform duration-500 group-hover:rotate-12"
          aria-hidden="true"
        >
          <circle
            cx="16"
            cy="16"
            r="14.5"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <path
            d="M16 5.5L18.4 13.6L26.5 16L18.4 18.4L16 26.5L13.6 18.4L5.5 16L13.6 13.6L16 5.5Z"
            stroke={tone === "light" ? "#FAF8F4" : "#0F2A2E"}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="1.8" fill={accentColor} />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[13px] sm:text-[17px] font-semibold tracking-[0.14em] sm:tracking-[0.22em] uppercase whitespace-nowrap",
            textColor
          )}
        >
          SAMPLE <span className="font-normal">TRAVEL</span>
        </span>
        {showTagline ? (
          <span className={cn("mt-1 text-[10px] tracking-[0.16em] uppercase", subColor)}>
            Explore More. Travel Better.
          </span>
        ) : null}
      </span>
    </Link>
  );
}
