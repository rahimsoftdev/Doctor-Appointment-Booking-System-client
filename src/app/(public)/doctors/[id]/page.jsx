import { Suspense } from "react";
import DoctorDetailsView from "./component/DoctorDetailsView";

export const metadata = {
  title: "Doctor Details | MediCare",
  description:
    "View specialist qualifications, consultation schedule, and available time slots.",
};

async function DoctorDetailsLoader({ params }) {
  const { id } = await params;
  return <DoctorDetailsView doctorId={id} />;
}

export default function DoctorDetailsPage({ params }) {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="app-container">
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-6 w-36 animate-pulse rounded-lg bg-surface-muted" />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-7" />
                <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-5" />
              </div>
            </div>
          }
        >
          <DoctorDetailsLoader params={params} />
        </Suspense>
      </div>
    </section>
  );
}
