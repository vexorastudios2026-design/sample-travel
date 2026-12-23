"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { formatCurrency } from "@/lib/currency";
import type {
  AdminUser,
  Booking,
  BookingStatus,
  CurrencyCode,
  DashboardStats,
  Destination,
  Enquiry,
  EnquiryStatus,
  PaymentStatus,
  TravelPackage,
} from "@/lib/types";
import { cn, formatDateShort } from "@/lib/utils";

type AdminTab = "overview" | "bookings" | "packages" | "enquiries";

export function AdminDashboardClient({
  admin,
  initialStats,
  initialBookings,
  initialPackages,
  destinations,
  initialEnquiries,
}: {
  admin: AdminUser;
  initialStats: DashboardStats;
  initialBookings: Booking[];
  initialPackages: TravelPackage[];
  destinations: Destination[];
  initialEnquiries: Enquiry[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState(initialStats);
  const [bookings, setBookings] = useState(initialBookings);
  const [packages, setPackages] = useState(initialPackages);
  const [enquiries, setEnquiries] = useState(initialEnquiries);

  // Filters for bookings
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [currencyFilter, setCurrencyFilter] = useState("ALL");

  // Booking Detail Modal
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [toast, setToast] = useState("");

  // Package Modal (Add / Edit)
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<TravelPackage | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const refreshAll = async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    setStats(data.stats);
    setBookings(data.bookings);
    setPackages(data.packages);
    setEnquiries(data.enquiries);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "ALL" && b.booking_status !== statusFilter) return false;
      if (paymentFilter !== "ALL" && b.payment_status !== paymentFilter) return false;
      if (currencyFilter !== "ALL" && b.selected_currency !== currencyFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${b.booking_ref} ${b.full_name} ${b.email} ${b.package_title} ${b.destination_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, paymentFilter, currencyFilter, search]);

  const handleUpdateBooking = async (
    bookingId: number,
    patch: { bookingStatus?: BookingStatus; paymentStatus?: PaymentStatus; adminNotes?: string }
  ) => {
    const res = await fetch(`/api/admin/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      showToast("Failed to update booking.");
      return;
    }
    await refreshAll();
    if (activeBooking && activeBooking.id === bookingId) {
      const data = await res.json();
      setActiveBooking(data.booking);
    }
    showToast("Booking record updated.");
  };

  const handleDeletePackage = async (pkg: TravelPackage) => {
    const ok = window.confirm(
      `Delete or archive "${pkg.title}"? Packages with existing bookings will be archived safely.`
    );
    if (!ok) return;
    const res = await fetch(`/api/admin/packages/${pkg.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not delete package.");
      return;
    }
    await refreshAll();
    showToast(data.message || "Package removed.");
  };

  const handleEnquiryStatus = async (id: number, status: EnquiryStatus) => {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await refreshAll();
      showToast("Enquiry status updated.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#0F2A2E] text-[#FAF8F4] border-b border-[#21454B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo tone="light" />
            <span className="hidden sm:inline-block rounded-full bg-[#B86B35] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
              Admin Console
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden md:inline text-[#C8D3D5]">{admin.email}</span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-[#345B61] px-3 py-1.5 text-[11px] hover:border-[#D59563]"
            >
              <ExternalLink className="h-3 w-3" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#1B4248] px-3 py-1.5 text-[11px] font-medium hover:bg-[#B86B35] transition-colors"
            >
              <LogOut className="h-3 w-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-[#DFD7C8] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: "overview", label: "Overview", icon: LayoutDashboard },
              { id: "bookings", label: `Bookings (${stats.total_bookings})`, icon: CalendarCheck },
              { id: "packages", label: `Packages (${stats.total_packages})`, icon: Package },
              { id: "enquiries", label: `Enquiries (${stats.total_enquiries})`, icon: Inbox },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "cursor-pointer inline-flex items-center gap-2 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors whitespace-nowrap",
                  active
                    ? "border-[#B86B35] text-[#0F2A2E]"
                    : "border-transparent text-[#6B7F83] hover:text-[#0F2A2E]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {toast ? (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#0F2A2E] text-white px-5 py-3 text-xs font-medium shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#7BD1B4]" />
          <span>{toast}</span>
        </div>
      ) : null}

      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-8">
        {/* OVERVIEW TAB */}
        {tab === "overview" ? (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-4xl font-medium text-[#0F2A2E]">
                  Operations Overview
                </h1>
                <p className="text-sm text-[#4F6468]">
                  Live snapshot from the local SQLite database (DEMO DATA &amp; DEMO SANDBOX
                  payments).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingPkg(null);
                  setPkgModalOpen(true);
                  setTab("packages");
                }}
                className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#B86B35] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#9C5728]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Package</span>
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard label="Total Bookings" value={stats.total_bookings} />
              <StatCard label="New Bookings" value={stats.new_bookings} accent />
              <StatCard label="Confirmed" value={stats.confirmed_bookings} tone="sage" />
              <StatCard label="Pending Payments" value={stats.pending_payments} tone="ochre" />
              <StatCard label="Cancelled" value={stats.cancelled_bookings} tone="muted" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#DFD7C8] bg-white p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7F83]">
                  Demo Verified Volume (INR)
                </span>
                <div className="mt-2 font-display text-4xl text-[#0F2A2E] tabular-nums">
                  {formatCurrency(stats.demo_revenue_inr, "INR")}
                </div>
                <p className="mt-1 text-xs text-[#6B7F83]">Sandbox only — no real settlement</p>
              </div>
              <div className="rounded-2xl border border-[#DFD7C8] bg-white p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7F83]">
                  Demo Verified Volume (AED)
                </span>
                <div className="mt-2 font-display text-4xl text-[#0F2A2E] tabular-nums">
                  {formatCurrency(stats.demo_revenue_aed, "AED")}
                </div>
                <p className="mt-1 text-xs text-[#6B7F83]">Sandbox only — no real settlement</p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DFD7C8] bg-white p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl font-medium text-[#0F2A2E]">
                  Recent Bookings
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("bookings")}
                  className="cursor-pointer text-xs font-semibold uppercase tracking-[0.1em] text-[#B86B35] hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#ECE5D9] text-[10px] uppercase tracking-[0.12em] text-[#6B7F83]">
                    <tr>
                      <th className="py-2.5 pr-4">Reference</th>
                      <th className="py-2.5 pr-4">Customer</th>
                      <th className="py-2.5 pr-4">Package</th>
                      <th className="py-2.5 pr-4">Total</th>
                      <th className="py-2.5 pr-4">Booking</th>
                      <th className="py-2.5">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EADF]">
                    {bookings.slice(0, 6).map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAF8F4]">
                        <td className="py-3 pr-4 font-mono font-semibold text-[#0F2A2E]">
                          {b.booking_ref}
                        </td>
                        <td className="py-3 pr-4">{b.full_name}</td>
                        <td className="py-3 pr-4 max-w-[200px] truncate">{b.package_title}</td>
                        <td className="py-3 pr-4 font-semibold tabular-nums">
                          {formatCurrency(b.display_total_amount, b.selected_currency)}
                        </td>
                        <td className="py-3 pr-4">
                          <StatusBadge status={b.booking_status} />
                        </td>
                        <td className="py-3">
                          <StatusBadge status={b.payment_status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}

        {/* BOOKINGS TAB */}
        {tab === "bookings" ? (
          <div className="space-y-6">
            <h1 className="font-display text-4xl font-medium text-[#0F2A2E]">
              Manage Bookings
            </h1>

            <div className="rounded-2xl border border-[#DFD7C8] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-[#6B7F83] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ref, guest, package..."
                  className="w-full rounded-full border border-[#DFD7C8] bg-[#FAF8F4] pl-9 pr-3 py-2 text-xs focus:border-[#0F2A2E] focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-full border border-[#DFD7C8] bg-[#FAF8F4] px-3.5 py-2 text-xs"
              >
                <option value="ALL">All Booking Statuses</option>
                <option value="NEW">NEW</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="rounded-full border border-[#DFD7C8] bg-[#FAF8F4] px-3.5 py-2 text-xs"
              >
                <option value="ALL">All Payment Statuses</option>
                <option value="PENDING">PENDING</option>
                <option value="VERIFIED_DEMO">VERIFIED_DEMO</option>
                <option value="FAILED">FAILED</option>
                <option value="REFUNDED">REFUNDED</option>
              </select>
              <select
                value={currencyFilter}
                onChange={(e) => setCurrencyFilter(e.target.value)}
                className="rounded-full border border-[#DFD7C8] bg-[#FAF8F4] px-3.5 py-2 text-xs"
              >
                <option value="ALL">All Currencies</option>
                <option value="INR">INR (₹)</option>
                <option value="AED">AED (د.إ)</option>
              </select>
            </div>

            <div className="rounded-2xl border border-[#DFD7C8] bg-white overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F1ECE2] text-[10px] uppercase tracking-[0.12em] text-[#0F2A2E]">
                  <tr>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Travel Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Booking Status</th>
                    <th className="px-4 py-3">Payment Status</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE5D9]">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-[#6B7F83]">
                        No bookings match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAF8F4]">
                        <td className="px-4 py-3 font-mono font-semibold text-[#0F2A2E]">
                          {b.booking_ref}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#0F2A2E]">{b.full_name}</div>
                          <div className="text-[11px] text-[#6B7F83]">{b.email}</div>
                        </td>
                        <td className="px-4 py-3 max-w-[180px] truncate">{b.package_title}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatDateShort(b.travel_date)}
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums whitespace-nowrap">
                          {formatCurrency(b.display_total_amount, b.selected_currency)}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={b.booking_status}
                            onChange={(e) =>
                              handleUpdateBooking(b.id, {
                                bookingStatus: e.target.value as BookingStatus,
                              })
                            }
                            className="rounded-lg border border-[#DFD7C8] bg-white px-2 py-1 text-[11px] font-medium"
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={b.payment_status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveBooking(b);
                              setNoteDraft(b.admin_notes || "");
                            }}
                            className="cursor-pointer rounded-full border border-[#DFD7C8] px-3 py-1 text-[11px] font-medium hover:bg-[#0F2A2E] hover:text-white transition-colors"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* PACKAGES TAB */}
        {tab === "packages" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-4xl font-medium text-[#0F2A2E]">
                  Manage Travel Packages
                </h1>
                <p className="text-sm text-[#4F6468]">
                  Add, edit pricing &amp; availability, or archive sample packages.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingPkg(null);
                  setPkgModalOpen(true);
                }}
                className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#B86B35] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#9C5728]"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Package</span>
              </button>
            </div>

            <div className="rounded-2xl border border-[#DFD7C8] bg-white overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F1ECE2] text-[10px] uppercase tracking-[0.12em] text-[#0F2A2E]">
                  <tr>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Destination</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Base Price (Adult)</th>
                    <th className="px-4 py-3">Seats</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE5D9]">
                  {packages.map((pkg) => (
                    <tr key={pkg.id} className="hover:bg-[#FAF8F4]">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0F2A2E]">{pkg.title}</div>
                        <div className="text-[10px] text-[#6B7F83]">{pkg.slug}</div>
                      </td>
                      <td className="px-4 py-3">{pkg.destination_name}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{pkg.duration_label}</td>
                      <td className="px-4 py-3 font-semibold tabular-nums whitespace-nowrap">
                        {formatCurrency(pkg.adult_price_base, pkg.base_currency)}{" "}
                        <span className="text-[10px] font-normal text-[#6B7F83]">
                          ({pkg.base_currency})
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{pkg.seats_available}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                            pkg.is_available
                              ? "bg-[#E7F4EE] text-[#1F5A4B]"
                              : "bg-[#EFEAE0] text-[#6B645A]"
                          )}
                        >
                          {pkg.is_available ? "Active" : "Unavailable"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPkg(pkg);
                            setPkgModalOpen(true);
                          }}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-[#DFD7C8] px-2.5 py-1 text-[11px] hover:bg-[#0F2A2E] hover:text-white"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePackage(pkg)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-[#E6B3A3] px-2.5 py-1 text-[11px] text-[#9E3A1C] hover:bg-[#FDF1ED]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* ENQUIRIES TAB */}
        {tab === "enquiries" ? (
          <div className="space-y-6">
            <h1 className="font-display text-4xl font-medium text-[#0F2A2E]">
              Contact Enquiries
            </h1>
            <div className="grid grid-cols-1 gap-4">
              {enquiries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DFD7C8] bg-white p-10 text-center text-sm text-[#6B7F83]">
                  No contact enquiries recorded yet.
                </div>
              ) : (
                enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-2xl border border-[#DFD7C8] bg-white p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#B86B35]">
                          {e.ref_no}
                        </span>
                        <span className="font-semibold text-sm text-[#0F2A2E]">
                          {e.full_name}
                        </span>
                        <span className="text-xs text-[#6B7F83]">• {e.destination_interest}</span>
                      </div>
                      <p className="text-xs text-[#4F6468]">
                        {e.email} {e.phone ? `· ${e.phone}` : ""}
                      </p>
                      <p className="text-sm text-[#2A4043] pt-1">{e.message}</p>
                    </div>
                    <select
                      value={e.status}
                      onChange={(ev) => handleEnquiryStatus(e.id, ev.target.value as EnquiryStatus)}
                      className="rounded-full border border-[#DFD7C8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium self-start"
                    >
                      <option value="NEW">NEW</option>
                      <option value="REPLIED">REPLIED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </main>

      {/* Booking Inspector Modal */}
      {activeBooking ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-[#FAF8F4] border border-[#DFD7C8] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-xs text-[#B86B35] font-semibold">
                  {activeBooking.booking_ref}
                </div>
                <h3 className="font-display text-2xl font-medium text-[#0F2A2E]">
                  {activeBooking.full_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="cursor-pointer rounded-full p-1 hover:bg-[#E8E0D1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-[#DFD7C8] bg-white p-4 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#6B7F83]">Package</span>
                <span className="font-medium">{activeBooking.package_title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7F83]">Travel Date</span>
                <span>{formatDateShort(activeBooking.travel_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7F83]">Guests / Rooms</span>
                <span>
                  {activeBooking.adults}A / {activeBooking.children}C · {activeBooking.rooms}R
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7F83]">Email / Phone</span>
                <span>
                  {activeBooking.email} · {activeBooking.phone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7F83]">WhatsApp</span>
                <span>{activeBooking.whatsapp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7F83]">Checkout Total</span>
                <span className="font-bold tabular-nums">
                  {formatCurrency(
                    activeBooking.display_total_amount,
                    activeBooking.selected_currency
                  )}
                </span>
              </div>
              {activeBooking.special_requirements ? (
                <div className="pt-2 border-t border-[#ECE5D9] text-[#4F6468]">
                  <strong>Special Notes:</strong> {activeBooking.special_requirements}
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B7F83] mb-1">
                  Booking Status
                </label>
                <select
                  value={activeBooking.booking_status}
                  onChange={(e) =>
                    handleUpdateBooking(activeBooking.id, {
                      bookingStatus: e.target.value as BookingStatus,
                    })
                  }
                  className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2 text-xs"
                >
                  <option value="NEW">NEW</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B7F83] mb-1">
                  Payment Status
                </label>
                <select
                  value={activeBooking.payment_status}
                  onChange={(e) =>
                    handleUpdateBooking(activeBooking.id, {
                      paymentStatus: e.target.value as PaymentStatus,
                    })
                  }
                  className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2 text-xs"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="VERIFIED_DEMO">VERIFIED_DEMO</option>
                  <option value="FAILED">FAILED</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B7F83] mb-1">
                Internal Admin Notes
              </label>
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  handleUpdateBooking(activeBooking.id, { adminNotes: noteDraft })
                }
                className="cursor-pointer mt-2 rounded-full bg-[#0F2A2E] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Package Add / Edit Modal */}
      {pkgModalOpen ? (
        <PackageFormModal
          destinations={destinations}
          editingPkg={editingPkg}
          onClose={() => setPkgModalOpen(false)}
          onSaved={async () => {
            setPkgModalOpen(false);
            await refreshAll();
            showToast(editingPkg ? "Package updated." : "Package created.");
          }}
        />
      ) : null}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  tone,
}: {
  label: string;
  value: number;
  accent?: boolean;
  tone?: "sage" | "ochre" | "muted";
}) {
  return (
    <div className="rounded-2xl border border-[#DFD7C8] bg-white p-5">
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B7F83]">
        {label}
      </div>
      <div
        className={cn(
          "mt-2 font-display text-4xl font-medium tabular-nums",
          accent
            ? "text-[#B86B35]"
            : tone === "sage"
            ? "text-[#2E6F5E]"
            : tone === "ochre"
            ? "text-[#9F6A18]"
            : tone === "muted"
            ? "text-[#6B7F83]"
            : "text-[#0F2A2E]"
        )}
      >
        {value}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    CONFIRMED: "bg-[#E7F4EE] text-[#1F5A4B]",
    VERIFIED_DEMO: "bg-[#E7F4EE] text-[#1F5A4B]",
    COMPLETED: "bg-[#E7EFF4] text-[#1D4761]",
    NEW: "bg-[#FDF0E6] text-[#9E4F1D]",
    PENDING: "bg-[#FFF5DF] text-[#8F6013]",
    FAILED: "bg-[#FCECE7] text-[#9A3318]",
    CANCELLED: "bg-[#EFEAE0] text-[#5F5A52]",
    REFUNDED: "bg-[#EFEAE0] text-[#5F5A52]",
  };
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap",
        styles[status] || "bg-[#F1ECE2] text-[#0F2A2E]"
      )}
    >
      {status}
    </span>
  );
}

function PackageFormModal({
  destinations,
  editingPkg,
  onClose,
  onSaved,
}: {
  destinations: Destination[];
  editingPkg: TravelPackage | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(editingPkg?.title || "");
  const [destinationId, setDestinationId] = useState(
    editingPkg?.destination_id || destinations[0]?.id || 1
  );
  const [shortDescription, setShortDescription] = useState(editingPkg?.short_description || "");
  const [fullDescription, setFullDescription] = useState(editingPkg?.full_description || "");
  const [durationDays, setDurationDays] = useState(editingPkg?.duration_days || 5);
  const [durationNights, setDurationNights] = useState(editingPkg?.duration_nights || 4);
  const [baseCurrency, setBaseCurrency] = useState<CurrencyCode>(
    editingPkg?.base_currency || "INR"
  );
  const [adultPriceBase, setAdultPriceBase] = useState(editingPkg?.adult_price_base || 29500);
  const [childPriceBase, setChildPriceBase] = useState(editingPkg?.child_price_base || 16500);
  const [hotelName, setHotelName] = useState(editingPkg?.hotel_name || "Demo Boutique Retreat");
  const [hotelCategory, setHotelCategory] = useState(
    editingPkg?.hotel_category || "4-Star Boutique (Demo)"
  );
  const [transportMode, setTransportMode] = useState(
    editingPkg?.transport_mode || "Private AC Transfers"
  );
  const [seatsAvailable, setSeatsAvailable] = useState(editingPkg?.seats_available ?? 16);
  const [isAvailable, setIsAvailable] = useState(editingPkg?.is_available ?? true);
  const [isFeatured, setIsFeatured] = useState(editingPkg?.is_featured ?? false);
  const [datesCsv, setDatesCsv] = useState(
    editingPkg?.available_dates.join(", ") || "2027-02-15, 2027-03-10, 2027-04-05"
  );
  const [inclusionsText, setInclusionsText] = useState(
    editingPkg?.inclusions.join("\n") || "Accommodation with daily breakfast\nPrivate airport transfers"
  );
  const [exclusionsText, setExclusionsText] = useState(
    editingPkg?.exclusions.join("\n") || "Airfare & visa fees\nPersonal expenses"
  );
  const [galleryCsv, setGalleryCsv] = useState(
    editingPkg?.gallery.join(", ") || destinations[0]?.hero_image || "/images/kashmir.jpg"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      title,
      destinationId: Number(destinationId),
      shortDescription,
      fullDescription: fullDescription || shortDescription,
      durationDays: Number(durationDays),
      durationNights: Number(durationNights),
      baseCurrency,
      adultPriceBase: Number(adultPriceBase),
      childPriceBase: Number(childPriceBase),
      singleRoomSupplementBase: editingPkg?.single_room_supplement_base || 0,
      hotelName,
      hotelCategory,
      hotelDescription: editingPkg?.hotel_description || "",
      transportMode,
      transportDescription: editingPkg?.transport_description || "",
      inclusions: inclusionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      exclusions: exclusionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      availableDates: datesCsv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      gallery: galleryCsv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      maxGuestsPerRoom: editingPkg?.max_guests_per_room || 3,
      categoryTags: editingPkg?.category_tags || ["Curated"],
      isFeatured,
      isPopular: editingPkg?.is_popular ?? true,
      isAvailable,
      seatsAvailable: Number(seatsAvailable),
    };

    try {
      const url = editingPkg
        ? `/api/admin/packages/${editingPkg.id}`
        : "/api/admin/packages";
      const res = await fetch(url, {
        method: editingPkg ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Check all required fields.");
        return;
      }
      onSaved();
    } catch {
      setError("Network error while saving package.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl rounded-2xl bg-[#FAF8F4] border border-[#DFD7C8] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-3xl font-medium text-[#0F2A2E]">
            {editingPkg ? "Edit Travel Package" : "Add Travel Package"}
          </h3>
          <button type="button" onClick={onClose} className="cursor-pointer p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error ? (
          <div className="rounded-lg bg-[#FDF1ED] border border-[#E6B3A3] px-3 py-2 text-xs text-[#8F3519]">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="font-semibold block mb-1">Package Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Destination *</label>
            <select
              value={destinationId}
              onChange={(e) => setDestinationId(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.region})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold block mb-1">Base Currency *</label>
            <select
              value={baseCurrency}
              onChange={(e) => setBaseCurrency(e.target.value as CurrencyCode)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            >
              <option value="INR">INR (₹)</option>
              <option value="AED">AED (د.إ)</option>
            </select>
          </div>
          <div>
            <label className="font-semibold block mb-1">Adult Price (Base) *</label>
            <input
              type="number"
              required
              min={500}
              value={adultPriceBase}
              onChange={(e) => setAdultPriceBase(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Child Price (Base) *</label>
            <input
              type="number"
              required
              min={0}
              value={childPriceBase}
              onChange={(e) => setChildPriceBase(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Duration Days</label>
            <input
              type="number"
              min={1}
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Duration Nights</label>
            <input
              type="number"
              min={0}
              value={durationNights}
              onChange={(e) => setDurationNights(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Hotel Name</label>
            <input
              required
              value={hotelName}
              onChange={(e) => setHotelName(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Hotel Category</label>
            <input
              required
              value={hotelCategory}
              onChange={(e) => setHotelCategory(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Transport Mode</label>
            <input
              required
              value={transportMode}
              onChange={(e) => setTransportMode(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Seats Available</label>
            <input
              type="number"
              min={0}
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold block mb-1">Short Description *</label>
            <textarea
              required
              minLength={10}
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold block mb-1">Full Description *</label>
            <textarea
              required
              minLength={20}
              rows={3}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold block mb-1">Available Dates (YYYY-MM-DD, comma separated)</label>
            <input
              value={datesCsv}
              onChange={(e) => setDatesCsv(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2 font-mono text-[11px]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold block mb-1">Gallery Image Paths/URLs (comma separated)</label>
            <input
              value={galleryCsv}
              onChange={(e) => setGalleryCsv(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2 font-mono text-[11px]"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Inclusions (one per line)</label>
            <textarea
              rows={3}
              value={inclusionsText}
              onChange={(e) => setInclusionsText(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Exclusions (one per line)</label>
            <textarea
              rows={3}
              value={exclusionsText}
              onChange={(e) => setExclusionsText(e.target.value)}
              className="w-full rounded-xl border border-[#DFD7C8] bg-white px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
              />
              <span>Available for Booking</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Featured Package</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-[#DFD7C8]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-[#DFD7C8] px-5 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-full bg-[#B86B35] px-6 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : editingPkg ? "Save Changes" : "Create Package"}
          </button>
        </div>
      </form>
    </div>
  );
}
