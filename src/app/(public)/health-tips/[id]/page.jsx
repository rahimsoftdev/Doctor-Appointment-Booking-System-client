import { Suspense } from "react";
import HealthPostDetailView from "./component/HealthPostDetailView";

export const metadata = {
  title: "Health Alert Details | MediCare",
  description:
    "View detailed doctor precautions, disease risks, and recommended remedies.",
};

async function HealthPostDetailLoader({ params }) {
  const { id } = await params;
  return <HealthPostDetailView postId={id} />;
}

export default function HealthPostDetailsPage({ params }) {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="app-container">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl space-y-5">
              <div className="h-6 w-36 animate-pulse rounded-lg bg-surface-muted" />
              <div className="h-72 animate-pulse rounded-3xl border border-border bg-surface-muted" />
              <div className="h-56 animate-pulse rounded-3xl border border-border bg-surface-muted" />
            </div>
          }
        >
          <HealthPostDetailLoader params={params} />
        </Suspense>
      </div>
    </section>
  );
}
