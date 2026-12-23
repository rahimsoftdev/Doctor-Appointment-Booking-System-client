import { Suspense } from "react";
import DoctorAppointmentsManager from "./component/DoctorAppointmentsManager";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Doctor Appointments | MediCare",
  description:
    "View your patient appointments, approve consultations, reschedule dates, or cancel with a reason.",
};

export default function DoctorAppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <DoctorAppointmentsManager />
    </Suspense>
  );
}
