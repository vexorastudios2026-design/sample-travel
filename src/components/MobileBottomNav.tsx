"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Compass, Home, Mail, Map } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/destinations", label: "Places", icon: Map },
  { href: "/packages", label: "Packages", icon: Compass },
  { href: "/checkout", label: "Book", icon: CalendarCheck },
  { href: "/contact", label: "Contact", icon: Mail },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  // Hide on admin, checkout, and package detail pages (which has its own sticky Book Now bar)
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/checkout") ||
    (pathname.startsWith("/packages/") && pathname.length > "/packages/".length)
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="no-print md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#DFD7C8] bg-[#FAF8F4]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgba(15,42,46,0.2)]"
    >
      <ul className="grid grid-cols-5 h-16">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href} className="flex">
              <Link
                href={item.href}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                  active ? "text-[#B86B35] font-semibold" : "text-[#4F6468]"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "stroke-[2.2]")} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
