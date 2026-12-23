import AuthGuard from "@/components/auth/AuthGuard";

// Role guard for all /dashboard/doctor/* routes: only doctor can access
export default function DoctorDashboardLayout({ children }) {
  return <AuthGuard allowedRoles={["doctor"]}>{children}</AuthGuard>;
}
