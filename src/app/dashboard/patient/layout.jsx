import AuthGuard from "@/components/auth/AuthGuard";

// Role guard for all /dashboard/patient/* routes: only patient can access
export default function PatientDashboardLayout({ children }) {
  return <AuthGuard allowedRoles={["patient"]}>{children}</AuthGuard>;
}
