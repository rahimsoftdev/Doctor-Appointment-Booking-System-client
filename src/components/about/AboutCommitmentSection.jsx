import { FaCalendarCheck, FaHeart, FaUserMd } from "react-icons/fa";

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

// Three-pillar overview section on About page
export default function AboutCommitmentSection() {
  return (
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
            From finding the right specialist to completing your consultation, we
            keep every step transparent, reliable, and patient-friendly.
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
  );
}
