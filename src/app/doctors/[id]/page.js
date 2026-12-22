import { Suspense } from "react";
import DoctorDetailsClient from "@/components/doctors/DoctorDetailsClient";

export const metadata = {
  title: "Doctor Details & Booking | MediCare",
  description:
    "View specialist details, chamber schedule, and book an available time slot online.",
};

// Awaits dynamic route params inside Suspense for Next.js 16 Cache Components
async function DoctorDetailsLoader({ params }) {
  const { id } = await params;
  return <DoctorDetailsClient doctorId={id} />;
}

export default function DoctorDetailsPage({ params }) {
  return (
    <section className="section-gap">
      <div className="app-container">
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface-muted" />
              <div className="h-72 animate-pulse rounded-2xl border border-border bg-surface-muted" />
            </div>
          }
        >
          <DoctorDetailsLoader params={params} />
        </Suspense>
      </div>
    </section>
  );
}
