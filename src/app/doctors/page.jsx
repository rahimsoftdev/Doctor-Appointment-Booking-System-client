import { Suspense } from "react";
import DoctorsBrowser from "@/components/doctors/DoctorsBrowser";

export const metadata = {
  title: "Find Doctors | MediCare",
  description:
    "Search, filter by medical specialty, and book appointments with verified doctors.",
};

export default function DoctorsPage() {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="app-container space-y-6">
        <div className="text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Verified Specialists
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
            Find Your Doctor
          </h1>
          <p className="mx-auto mt-1.5 max-w-2xl text-sm text-muted-foreground sm:mx-0">
            Search by name or filter across all 8 medical specialties to book
            your consultation smoothly.
          </p>
        </div>

        {/* Suspense boundary required for useSearchParams in Next.js 16 */}
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-border bg-surface-muted"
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
