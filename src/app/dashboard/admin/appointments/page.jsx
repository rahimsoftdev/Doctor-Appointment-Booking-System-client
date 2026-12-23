import { Suspense } from "react";
import AdminAppointmentsView from "./component/AdminAppointmentsView";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "All Appointments | MediCare Admin",
  description: "Monitor all patient appointments and verified payments across MediCare.",
};

export default function AdminAppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <AdminAppointmentsView />
    </Suspense>
  );
}
