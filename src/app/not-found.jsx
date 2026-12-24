import { Suspense } from "react";
import Link from "next/link";
import { FaHeartbeat, FaStethoscope } from "react-icons/fa";
import {
  FiArrowRight,
  FiCalendar,
  FiHome,
  FiPhoneCall,
  FiSearch,
} from "react-icons/fi";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Page Not Found | MediCare",
  description:
    "The requested MediCare page could not be found. Browse verified doctors, check health alerts, or return home.",
};

const HELPFUL_DESTINATIONS = [
  {
    title: "Find Doctors",
    description: "Browse verified specialists and book available slots.",
    href: "/doctors",
    icon: FiCalendar,
    accent: "bg-primary-soft text-primary",
  },
  {
    title: "Health Alerts",
    description: "Read trusted medical tips and seasonal advisories.",
    href: "/health-tips",
    icon: FaHeartbeat,
    accent: "bg-secondary-soft text-secondary",
  },
  {
    title: "Contact Support",
    description: "Need help with an appointment? Reach our care team.",
    href: "/contact",
    icon: FiPhoneCall,
    accent: "bg-primary-soft text-primary",
  },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Suspense
        fallback={
          <div className="h-16 border-b border-border bg-surface sm:h-18" />
        }
      >
        <Navbar />
      </Suspense>

      <main className="relative flex flex-1 items-center overflow-hidden py-12 sm:py-16 lg:py-20">
        {/* Soft decorative clinical backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary-soft/60 blur-3xl sm:h-96 sm:w-96"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-secondary-soft/50 blur-3xl"
        />

        <div className="app-container relative z-10">
          <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-surface/95 p-6 text-center shadow-sm backdrop-blur-sm sm:p-10 lg:p-12">
            {/* Status pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-muted px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              <span>Error 404 • Page Not Found</span>
            </div>

            {/* Stylized 404 medical graphic */}
            <div className="mt-6 flex items-center justify-center gap-3 sm:gap-5">
              <span className="text-6xl font-extrabold tracking-tight text-foreground sm:text-7xl lg:text-8xl">
                4
              </span>
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-primary-soft text-primary shadow-xs sm:h-20 sm:w-20 sm:rounded-3xl">
                <FaStethoscope className="h-7 w-7 sm:h-9 sm:w-9" />
                <span className="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-xs">
                  <FiSearch className="h-3.5 w-3.5" />
                </span>
              </div>
              <span className="text-6xl font-extrabold tracking-tight text-foreground sm:text-7xl lg:text-8xl">
                4
              </span>
            </div>

            {/* Headline & description */}
            <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              We couldn&apos;t locate that{" "}
              <span className="text-primary">MediCare</span> page
            </h1>

            <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              The route or appointment link you followed may have moved,
              expired, or been mistyped. You can head back home or jump
              straight to finding a verified specialist.
            </p>

            {/* Primary action buttons */}
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover sm:text-base"
              >
                <FiHome className="h-4 w-4" />
                <span>Back to Home</span>
              </Link>
              <Link
                href="/doctors"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft/50 hover:text-primary sm:text-base"
              >
                <FiSearch className="h-4 w-4" />
                <span>Browse Doctors</span>
              </Link>
            </div>

            {/* Quick destination cards */}
            <div className="mt-10 border-t border-border pt-8 text-left">
              <p className="text-center text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Helpful Destinations
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                {HELPFUL_DESTINATIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex flex-col justify-between rounded-2xl border border-border bg-background p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-xs"
                    >
                      <div>
                        <span
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${item.accent}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <h2 className="mt-3 text-sm font-bold text-foreground group-hover:text-primary">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        <span>Explore</span>
                        <FiArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
