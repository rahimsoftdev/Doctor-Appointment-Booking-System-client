import { Suspense } from "react";
import DoctorsBrowser from "@/components/doctors/DoctorsBrowser";

export const metadata = {
  title: "Find Doctors | MediCare",
  description:
    "Search, filter, and book appointments with verified doctors across medical specialties.",
};

export default function DoctorsPage() {
  return (
    <section className="section-gap">
      <div className="app-container space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
            Verified Specialists
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl lg:text-4xl">
            Find Your Doctor
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Filter by specialty, available day, or consultation fee and book an
            open slot with zero double booking.
          </p>
        </div>

        {/* Suspense boundary required for useSearchParams in Next.js 16 */}
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted"
                />
              ))}
            </div>
          }
        >
          <DoctorsBrowser />
        </Suspense>
      </div>
    </section>
  );
}
