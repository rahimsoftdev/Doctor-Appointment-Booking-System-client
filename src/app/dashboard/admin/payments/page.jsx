import { Suspense } from "react";
import AdminPaymentsView from "./component/AdminPaymentsView";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Payments | MediCare Admin",
  description: "Monitor all verified Stripe transactions and platform revenue.",
};

export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-32 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <AdminPaymentsView />
    </Suspense>
  );
}
