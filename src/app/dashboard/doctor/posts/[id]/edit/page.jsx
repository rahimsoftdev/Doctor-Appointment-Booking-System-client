import { Suspense } from "react";
import EditHealthPostView from "./component/EditHealthPostView";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Edit Health Post | MediCare",
  description: "Edit your published or moderated health precaution post.",
};

async function EditHealthPostLoader({ params }) {
  const { id } = await params;
  return <EditHealthPostView postId={id} />;
}

export default function EditDoctorHealthPostPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="h-28 animate-pulse rounded-3xl border border-border bg-surface-muted" />
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface-muted" />
        </div>
      }
    >
      <EditHealthPostLoader params={params} />
    </Suspense>
  );
}
