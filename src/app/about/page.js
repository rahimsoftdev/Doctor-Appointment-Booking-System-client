import Link from "next/link";
import {
  FaCalendarCheck,
  FaShieldAlt,
  FaStethoscope,
  FaUserMd,
  FaUserShield,
} from "react-icons/fa";
import { FiArrowRight, FiCheckCircle } from "react-icons/fi";

// Core platform roles and responsibilities
const ROLES = [
  {
    title: "Patient",
    icon: FaCalendarCheck,
    description:
      "Browse specialists, pick open time slots, complete Stripe checkout, and view appointment & payment history.",
  },
  {
    title: "Doctor",
    icon: FaUserMd,
    description:
      "Manage chamber schedules and slots, confirm or decline requests, and mark consultations as completed.",
  },
  {
    title: "Admin",
    icon: FaUserShield,
    description:
      "Oversee users, assign roles or block accounts, monitor all appointments, and track Stripe payment records.",
  },
];

// Security & reliability highlights
const GUARANTEES = [
  "Server-enforced no double-booking rule for every doctor and date",
  "Better Auth authentication with Google Login and role-based JWT protection",
  "Stripe sandbox payments verified on the server before booking confirmation",
  "Responsive, accessible experience across mobile, tablet, and desktop",
];

export const metadata = {
  title: "About MediCare | Doctor Appointment Booking System",
  description:
    "Learn how MediCare connects patients, doctors, and administrators with verified slot booking and Stripe payments.",
};

export default function AboutPage() {
  return (
    <>
      {/* Intro section */}
      <section className="section-gap border-b border-border bg-surface">
        <div className="app-container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary sm:text-sm">
              <FaStethoscope className="h-3.5 w-3.5" />
              About MediCare
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Making Doctor Appointments{" "}
              <span className="text-primary">Simple & Reliable</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              MediCare solves long clinic queues and scheduling conflicts by
              giving patients real-time slot visibility, verified online
              payments, and dedicated dashboards for Patients, Doctors, and
              Admins.
            </p>
          </div>
        </div>
      </section>

      {/* Role-based workflow cards */}
      <section className="section-gap">
        <div className="app-container">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
              How Roles Collaborate
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
              Built for Three Dedicated Roles
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-7"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-foreground">
                    {role.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {role.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Guarantees & CTA */}
      <section className="section-gap border-t border-border bg-surface">
        <div className="app-container">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
                <FaShieldAlt className="h-4 w-4" />
                <span>Platform Guarantees</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                Designed for Safety, Clarity & Zero Conflicts
              </h2>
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

            <div className="rounded-2xl border border-border bg-background p-6 sm:p-8 lg:col-span-5">
              <h3 className="text-xl font-bold text-foreground">
                Start Booking Today
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Explore available specialists or sign up to book your next
                consultation in under two minutes.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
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

