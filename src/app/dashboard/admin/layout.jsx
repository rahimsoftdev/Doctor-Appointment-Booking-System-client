import AuthGuard from "@/components/auth/AuthGuard";

// Role guard for all /dashboard/admin/* routes: only admin can access
export default function AdminDashboardLayout({ children }) {
  return <AuthGuard allowedRoles={["admin"]}>{children}</AuthGuard>;
}
