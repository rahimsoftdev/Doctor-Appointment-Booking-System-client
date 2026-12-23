import Link from "next/link";
import {
  FaCalendarCheck,
  FaHeart,
  FaShieldAlt,
  FaStethoscope,
  FaUserMd,
} from "react-icons/fa";
import { FiArrowRight, FiCheckCircle, FiClock } from "react-icons/fi";

// Healthcare platform highlights
const STATS = [
  { value: "8+", label: "Medical Specialties" },
  { value: "50+", label: "Verified Specialists" },
  { value: "100%", label: "Secure Online Booking" },
];

// Core pillars of MediCare healthcare experience
const PILLARS = [
  {
    title: "Patient-First Care",
    icon: FaHeart,
    description:
      "Find trusted specialists near you, view chamber schedules, and book an appointment in minutes without waiting in long queues.",
  },
  {
    title: "Verified Specialists",
    icon: FaUserMd,
    description:
      "Every doctor profile lists verified degrees, years of clinical experience, consultation fees, and real-time slot availability.",
  },
  {
    title: "Dedicated Care Tracking",
    icon: FaCalendarCheck,
    description:
      "Stay informed at every step—receive instant payment confirmation, doctor approval updates, and visit history in one place.",
  },
];

// Patient safety & booking guarantees
const GUARANTEES = [
  "Guaranteed conflict-free time slots — your reserved slot belongs only to you",
  "Verified medical doctors across Cardiology, Neurology, Pediatrics, and more",
  "Safe, encrypted online payments with instant appointment confirmation",
  "Easy sign-in with email or Google to manage your upcoming consultations",
];

export const metadata = {
  title: "About MediCare | Trusted Doctor Appointment Platform",
  description:
    "Learn how MediCare makes booking verified specialists simple, transparent, and stress-free for patients and clinics.",
};

export default function AboutPage() {
  return (
    <>
      {/* Hero / Intro section */}
      <section className="border-b border-border bg-surface py-10 sm:py-12 lg:py-16">
        <div className="app-container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary sm:text-sm">
              <FaStethoscope className="h-3.5 w-3.5" />
              <span>About MediCare</span>
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Making Quality Healthcare{" "}
              <span className="text-primary">Easy to Book</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              MediCare helps patients connect with experienced doctors without
              crowded waiting rooms, missed schedules, or booking confusion.
            </p>
          </div>

          {/* Compact highlight strip */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-background p-5 text-center shadow-xs"
              >
                <p className="text-2xl font-extrabold text-primary sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why MediCare section */}
      <section className="section-gap bg-background">
        <div className="app-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
              Our Commitment
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
              Healthcare Designed Around Your Time
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              From finding the right specialist to completing your consultation,
              we keep every step transparent, reliable, and patient-friendly.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-surface p-6 text-center shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 sm:p-7 md:text-left"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Patient promises & CTA */}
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
    </>
  );
}
