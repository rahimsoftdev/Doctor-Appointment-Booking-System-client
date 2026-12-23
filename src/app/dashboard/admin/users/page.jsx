import { Suspense } from "react";
import AdminUsersManager from "./component/AdminUsersManager";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Manage Users | MediCare Admin",
  description: "View all users, change user roles, and block or unblock accounts.",
};

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-32 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <AdminUsersManager />
    </Suspense>
  );
}
