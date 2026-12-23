import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import FaqAccordion from "@/components/home/FaqAccordion";

const FAQ_ITEMS = [
  {
    question: "How does MediCare prevent double booking?",
    answer:
      "Once a time slot is reserved, it is automatically locked for that doctor and date so no two patients can book the same slot.",
  },
  {
    question: "Do I need an account before browsing doctors?",
    answer:
      "You can browse all doctors, qualifications, fees, and available slots freely. Signing in is only required when you confirm and pay for your appointment.",
  },
  {
    question: "Are online consultation payments secure?",
    answer:
      "Yes. All online payments are processed securely through Stripe and verified before your appointment is confirmed.",
  },
  {
    question: "What happens after I book and pay?",
    answer:
      "Your appointment appears in your patient account with payment status. Once the doctor confirms your slot, you will see your updated consultation status right away.",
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
              Everything you need to know about finding specialists, reserving
              time slots, online payments, and managing your consultations.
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
