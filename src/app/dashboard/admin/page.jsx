import AdminOverviewClient from "./component/AdminOverviewClient";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Admin Dashboard | MediCare",
  description:
    "Platform analytics, revenue charts, users, doctors, and appointment insights.",
};

export default function AdminDashboardPage() {
  return <AdminOverviewClient />;
}
