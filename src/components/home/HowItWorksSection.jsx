import { FaCalendarCheck, FaCheckCircle } from "react-icons/fa";
import { FiCreditCard, FiSearch } from "react-icons/fi";

// Four-step booking & verification workflow
const STEPS = [
  {
    step: "01",
    title: "Find Your Doctor",
    description:
      "Search and filter verified specialists by department, fee range, experience, and chamber day.",
    icon: FiSearch,
  },
  {
    step: "02",
    title: "Select Open Time Slot",
    description:
      "Pick a date and available slot. Already booked slots stay locked to prevent double booking.",
    icon: FaCalendarCheck,
  },
  {
    step: "03",
    title: "Pay Securely Online",
    description:
      "Complete your consultation fee payment safely online and receive instant booking confirmation.",
    icon: FiCreditCard,
  },
  {
    step: "04",
    title: "Visit Your Doctor",
    description:
      "Track your appointment status from confirmation to completion right from your patient account.",
    icon: FaCheckCircle,
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="section-gap">
      <div className="app-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
            Simple Process
          </p>
          <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
            How MediCare Works
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            From finding a specialist to getting confirmed—every step is fast,
            transparent, and protected against slot conflicts.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-border bg-surface p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-2xl font-extrabold text-border">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">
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
