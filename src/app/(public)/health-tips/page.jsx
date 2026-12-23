import { Suspense } from "react";
import HealthPostsBrowser from "./component/HealthPostsBrowser";

export const metadata = {
  title: "Health Alerts & Precautions | MediCare",
  description:
    "Read verified doctor-authored precautionary health posts, possible disease warnings, and practical remedies.",
};

export default function HealthTipsPage() {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="app-container space-y-6">
        <div className="text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Doctor Advisories & Precautions
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
            Health Awareness & Precaution Alerts
          </h1>
          <p className="mx-auto mt-1.5 max-w-2xl text-sm text-muted-foreground sm:mx-0">
            Explore verified preventive guides from specialist doctors—learn
            warning signs, possible diseases, and practical remedies.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-96 animate-pulse rounded-2xl border border-border bg-surface-muted"
                />
              ))}
            </div>
          }
        >
          <HealthPostsBrowser />
        </Suspense>
      </div>
    </section>
  );
}
