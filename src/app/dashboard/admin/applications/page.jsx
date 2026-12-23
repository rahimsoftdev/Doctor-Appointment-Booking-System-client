import { Suspense } from "react";
import DoctorApplicationsManager from "./component/DoctorApplicationsManager";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Doctor Applications | MediCare Admin",
  description: "Review, approve, or reject doctor onboarding applications.",
};

export default function AdminDoctorApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-32 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <DoctorApplicationsManager />
    </Suspense>
  );
}
