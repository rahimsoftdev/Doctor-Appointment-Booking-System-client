import Link from "next/link";
import {
  FaCalendarCheck,
  FaCheckCircle,
  FaShieldAlt,
  FaUserMd,
} from "react-icons/fa";
import { FiArrowRight, FiClock } from "react-icons/fi";
import HeroSearch from "@/components/home/HeroSearch";

// Trust indicators shown below Hero search
const HERO_STATS = [
  {
    icon: FaUserMd,
    value: "50+ Specialists",
    label: "Verified across 8 departments",
  },
  {
    icon: FaCalendarCheck,
    value: "No Double Booking",
    label: "Real-time slot protection",
  },
  {
    icon: FaShieldAlt,
    value: "Stripe Verified",
    label: "Safe & instant online payment",
  },
];

export default function HeroSection() {
  return (
    <section className="section-gap border-b border-border bg-surface">
      <div className="app-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: headline, quick search, and primary CTAs */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary sm:text-sm">
              <FaCheckCircle className="h-3.5 w-3.5" />
              Trusted Healthcare Appointment Platform
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Book Your Doctor Appointment{" "}
              <span className="text-primary">Without Waiting in Line</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Browse experienced specialists, pick a convenient time slot with
              zero double-booking risk, pay securely via Stripe, and track your
              appointment status from one dashboard.
            </p>

            {/* Quick search bar */}
            <HeroSearch />

            {/* Action buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <span>Find a Doctor</span>
                <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-secondary hover:text-secondary"
              >
                <span>How It Works</span>
              </Link>
            </div>

            {/* Trust badges grid */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {HERO_STATS.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.value}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background p-3.5"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-soft text-secondary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {stat.value}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column: clean visual appointment preview card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                    Live Slot Preview
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">
                    Instant Slot Confirmation
                  </h2>
                </div>
                <span className="rounded-full bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary">
                  Available Today
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft font-bold text-primary">
                    AR
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-foreground">
                      Dr. Ayesha Rahman
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      Cardiology • MBBS, FCPS
                    </p>
                  </div>
                  <span className="text-sm font-bold text-primary">৳1200</span>
                </div>

                <div>
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <FiClock className="h-3.5 w-3.5 text-primary" />
                    Sample Time Slots
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-medium">
                    <span className="rounded-lg border border-primary bg-primary-soft py-2 font-semibold text-primary">
                      10:00 AM
                    </span>
                    <span className="rounded-lg border border-border bg-surface-muted py-2 text-muted-foreground line-through">
                      10:30 AM
                    </span>
                    <span className="rounded-lg border border-border bg-surface py-2 text-foreground">
                      11:00 AM
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-secondary-soft/70 px-4 py-3 text-xs font-medium text-secondary">
                  <span>Workflow: Pending → Paid → Approved → Completed</span>
                </div>

                <Link
                  href="/doctors"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-secondary py-3 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary-hover"
                >
                  <span>Explore All Doctors</span>
                  <FiArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
