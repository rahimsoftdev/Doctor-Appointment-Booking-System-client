import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import FaqAccordion from "@/components/home/FaqAccordion";

const FAQ_ITEMS = [
  {
    question: "How does MediCare prevent double booking?",
    answer:
      "Once a time slot is booked and active (Pending, Paid, or Approved), it is locked for that doctor and date. Both the slot picker UI and the server validate availability before confirming any new appointment.",
  },
  {
    question: "Do I need an account before booking a doctor?",
    answer:
      "You can browse all doctors, details, and available slots publicly without logging in. When you click Book & Pay, you will be redirected to Login and automatically returned to your selected doctor page.",
  },
  {
    question: "How are online payments verified?",
    answer:
      "Payments are processed through Stripe in sandbox mode and verified directly on the server before updating your booking status to Paid.",
  },
  {
    question: "What happens after I pay for an appointment?",
    answer:
      "Your appointment appears in your Patient Dashboard with payment status. The doctor reviews and approves the request, and updates it to Completed once your consultation finishes.",
  },
];

export default function FaqAndCtaSection() {
  return (
    <section className="section-gap border-t border-border bg-surface">
      <div className="app-container space-y-14">
        {/* FAQ block */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="text-center lg:col-span-5 lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
              Common Questions
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Everything you need to know about booking time slots, Stripe
              payments, and managing appointments across Patient, Doctor, and
              Admin dashboards.
            </p>
          </div>
          <div className="lg:col-span-7">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>

        {/* Bottom CTA banner */}
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-primary px-6 py-8 text-center text-primary-foreground sm:px-10 sm:py-10 lg:flex-row lg:items-center lg:text-left">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to Book Your Appointment?
            </h2>
            <p className="mt-2 text-sm opacity-90 sm:text-base">
              Find the right specialist today or create a free patient account
              to manage your consultations effortlessly.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-opacity hover:opacity-90"
            >
              <span>Find Doctors</span>
              <FiArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white/10"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
