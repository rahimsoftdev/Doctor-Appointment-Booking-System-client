import { Suspense } from "react";
import DoctorHealthPostsManager from "./component/DoctorHealthPostsManager";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "My Health Posts | MediCare",
  description:
    "Create, edit, delete, and track moderation status of your precautionary health posts.",
};

export default function DoctorHealthPostsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <DoctorHealthPostsManager />
    </Suspense>
  );
}
