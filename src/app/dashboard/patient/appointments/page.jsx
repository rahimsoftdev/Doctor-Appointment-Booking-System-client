import { Suspense } from "react";
import PatientAppointmentsView from "./component/PatientAppointmentsView";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "My Appointments | MediCare",
  description: "View your booked doctor appointments and payment status.",
};

export default function PatientAppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <PatientAppointmentsView />
    </Suspense>
  );
}
