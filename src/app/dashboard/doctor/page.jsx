import AuthGuard from "@/components/auth/AuthGuard";
import SimpleDashboardShell from "@/components/dashboard/SimpleDashboardShell";

export const metadata = {
  title: "Doctor Dashboard | MediCare",
  description: "Manage your appointment requests and consultation schedule.",
};

const DOCTOR_HIGHLIGHTS = [
  {
    label: "Requests",
    value: "Appointment Queue",
    note: "Review and approve patient bookings",
  },
  {
    label: "Schedule",
    value: "Available Slots",
    note: "Manage consultation days and times",
  },
  {
    label: "Profile",
    value: "Doctor Profile",
    note: "Verified specialist access",
  },
];

export default function DoctorDashboardPage() {
  return (
    <AuthGuard allowedRoles={["doctor"]}>
      <SimpleDashboardShell
        title="Welcome to Doctor Dashboard"
        subtitle="Manage incoming appointment requests, your weekly schedule, and patient visits."
        highlights={DOCTOR_HIGHLIGHTS}
        primaryAction={{ label: "View Public Doctors", href: "/doctors" }}
      />
    </AuthGuard>
  );
}
