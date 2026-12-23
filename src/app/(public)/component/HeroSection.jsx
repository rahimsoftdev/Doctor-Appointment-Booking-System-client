import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

// Simple Home banner with responsive positioning across mobile, tablet, laptop & desktop
export default function HeroSection() {
  return (
    <section className="border-b border-border bg-surface pt-8 pb-0 sm:pt-10 lg:pt-8">
      <div className="app-container">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Content column: below image on mobile/tablet, vertically centered left on laptop+ */}
          <div className="order-2 pb-10 text-center sm:pb-12 md:pb-14 lg:order-1 lg:col-span-7 lg:self-center lg:py-14 lg:text-left">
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

          {/* Image column: top centered on mobile/tablet, bottom-right flush on laptop+ */}
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:self-end lg:justify-end">
            <div className="relative w-full max-w-[240px] sm:max-w-[290px] lg:max-w-[340px] xl:max-w-[380px]">
              <Image
                src="/images/hero-doctor.png"
                alt="Verified medical doctor portrait"
                width={1130}
                height={1501}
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
