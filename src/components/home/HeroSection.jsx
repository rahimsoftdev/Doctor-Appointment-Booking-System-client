import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

// Simple Home banner with title, short description, one CTA button, and transparent doctor image
export default function HeroSection() {
  return (
    <section className="border-b border-border bg-surface pt-10 pb-0 sm:pt-12 md:pt-15 lg:pt-20">
      <div className="app-container">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          {/* Content column: below image on small devices, left side on laptop+ */}
          <div className="order-2 pb-10 text-center sm:pb-12 md:pb-15 lg:order-1 lg:col-span-7 lg:pb-20 lg:text-left">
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

          {/* Image column: top on small devices, right side flush with bottom on laptop+ */}
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-[280px] sm:max-w-[330px] lg:max-w-[380px]">
              <Image
                src="/images/hero-doctor.png"
                alt="Verified medical doctor portrait"
                width={436}
                height={570}
                priority
                className="block h-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
