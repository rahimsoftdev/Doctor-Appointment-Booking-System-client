import AuthGuard from "@/components/auth/AuthGuard";

// Protects all /dashboard routes: checks login before rendering any role dashboard
export default function DashboardLayout({ children }) {
  return <AuthGuard>{children}</AuthGuard>;
}
