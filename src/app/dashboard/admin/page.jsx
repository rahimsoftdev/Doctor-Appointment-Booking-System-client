import AuthGuard from "@/components/auth/AuthGuard";
import SimpleDashboardShell from "@/components/dashboard/SimpleDashboardShell";

export const metadata = {
  title: "Admin Dashboard | MediCare",
  description: "Manage users, doctors, appointments, and platform overview.",
};

const ADMIN_HIGHLIGHTS = [
  {
    label: "Users",
    value: "Role & Access",
    note: "Manage patient, doctor, and admin roles",
  },
  {
    label: "Doctors",
    value: "Doctor Directory",
    note: "Verify and manage listed specialists",
  },
  {
    label: "Payments",
    value: "Platform Revenue",
    note: "Monitor appointments and transactions",
  },
];

export default function AdminDashboardPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <SimpleDashboardShell
        title="Welcome to Admin Dashboard"
        subtitle="Control users, roles, doctor listings, appointments, and system payments."
        highlights={ADMIN_HIGHLIGHTS}
        primaryAction={{ label: "Back to Home", href: "/" }}
      />
    </AuthGuard>
  );
}
