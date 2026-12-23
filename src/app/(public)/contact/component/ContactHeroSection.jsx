import { FiMessageSquare } from "react-icons/fi";

// Intro header for Contact Us page
export default function ContactHeroSection() {
  return (
    <section className="border-b border-border bg-surface py-10 sm:py-12 lg:py-14">
      <div className="app-container">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary sm:text-sm">
            <FiMessageSquare className="h-3.5 w-3.5" />
            <span>Contact Us</span>
          </span>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            We&apos;re Here to <span className="text-primary">Help You</span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Have a question about doctor appointments, slot availability, or
            payments? Reach out by phone, email, or send us a message below.
          </p>
        </div>
      </div>
    </section>
  );
}
