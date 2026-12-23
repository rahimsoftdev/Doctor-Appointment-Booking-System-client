import { Suspense } from "react";
import AdminHealthPostsModerator from "./component/AdminHealthPostsModerator";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Moderate Health Posts | MediCare",
  description:
    "Review doctor precautionary posts and approve or reject with feedback.",
};

export default function AdminHealthPostsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <AdminHealthPostsModerator />
    </Suspense>
  );
}
