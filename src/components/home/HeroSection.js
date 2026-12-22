import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

// Simple Home banner with title, short description, one CTA button, and doctor image
export default function HeroSection() {
  return (
    <section className="section-gap border-b border-border bg-surface">
      <div className="app-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Title, short description, and single button */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Book Your Doctor Appointment{" "}
              <span className="text-primary">Easily & Securely</span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
              Find trusted specialists, select an available time slot without
              double booking, and confirm your visit online in minutes.
            </p>

            <div className="mt-7">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover sm:text-base"
              >
                <span>Book Appointment</span>
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right column: Real doctor portrait photo */}
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-surface-muted shadow-sm lg:max-w-lg">
              <Image
                src="/images/hero-doctor.jpg"
                alt="Verified medical doctor portrait"
                width={900}
                height={600}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

