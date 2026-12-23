import DashboardRedirect from "@/components/dashboard/DashboardRedirect";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Dashboard | MediCare",
  description: "Redirecting to your role-based MediCare dashboard.",
};

export default function DashboardIndexPage() {
  return <DashboardRedirect />;
}
