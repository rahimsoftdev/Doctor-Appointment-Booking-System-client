import AuthGuard from "@/components/auth/AuthGuard";
import SimpleDashboardShell from "@/components/dashboard/SimpleDashboardShell";

export const metadata = {
  title: "Patient Dashboard | MediCare",
  description: "Manage your doctor appointments and bookings.",
};

const PATIENT_HIGHLIGHTS = [
  {
    label: "Appointments",
    value: "My Bookings",
    note: "View upcoming and past visits",
  },
  {
    label: "Payments",
    value: "Payment History",
    note: "Track confirmed consultation fees",
  },
  {
    label: "Profile",
    value: "Patient Account",
    note: "Verified patient access",
  },
];

export default function PatientDashboardPage() {
  return (
    <AuthGuard allowedRoles={["patient"]}>
      <SimpleDashboardShell
        title="Welcome to Patient Dashboard"
        subtitle="Browse doctors, book available time slots, and track your upcoming visits."
        highlights={PATIENT_HIGHLIGHTS}
        primaryAction={{ label: "Find Doctors", href: "/doctors" }}
      />
    </AuthGuard>
  );
}
