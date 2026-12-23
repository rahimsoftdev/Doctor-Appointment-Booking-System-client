import Link from "next/link";
import { FaShieldAlt } from "react-icons/fa";
import { FiArrowRight, FiCheckCircle, FiClock } from "react-icons/fi";

// Patient safety & booking guarantees
const GUARANTEES = [
  "Guaranteed conflict-free time slots — your reserved slot belongs only to you",
  "Verified medical doctors across Cardiology, Neurology, Pediatrics, and more",
  "Safe, encrypted online payments with instant appointment confirmation",
  "Easy sign-in with email or Google to manage your upcoming consultations",
];

// Patient trust promises and call-to-action card
export default function AboutTrustSection() {
  return (
    <section className="section-gap border-t border-border bg-surface">
      <div className="app-container">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
                <FaShieldAlt className="h-4 w-4" />
                <span>Why Patients Trust Us</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                Safe, Transparent & Stress-Free Visits
              </h2>
            </div>

            <ul className="mt-6 space-y-3.5">
              {GUARANTEES.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <FiCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
                  <span className="text-sm text-foreground sm:text-base">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-background p-6 text-center shadow-xs sm:p-8 lg:col-span-5 lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <FiClock className="h-4 w-4" />
              <span>24/7 Online Booking</span>
            </div>
            <h3 className="mt-2 text-xl font-bold text-foreground">
              Ready to Book Your Visit?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Browse our specialists by medical department or create a free
              patient account to schedule your next consultation.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center lg:flex-col">
              <Link
                href="/doctors"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <span>Browse Doctors</span>
                <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Create Patient Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
