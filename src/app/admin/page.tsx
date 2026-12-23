import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { getServerAdminSession } from "@/lib/auth";
import {
  getDashboardStats,
  listBookings,
  listDestinations,
  listEnquiries,
  listPackages,
} from "@/lib/db";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminPage() {
  const admin = await getServerAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminDashboardClient
      admin={admin}
      initialStats={getDashboardStats()}
      initialBookings={listBookings()}
      initialPackages={listPackages({ includeUnavailable: true })}
      destinations={listDestinations()}
      initialEnquiries={listEnquiries()}
    />
  );
}
