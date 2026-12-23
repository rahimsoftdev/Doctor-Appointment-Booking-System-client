import { FaStethoscope } from "react-icons/fa";

// Healthcare platform highlights
const STATS = [
  { value: "8+", label: "Medical Specialties" },
  { value: "50+", label: "Verified Specialists" },
  { value: "100%", label: "Secure Online Booking" },
];

// Intro banner and key metrics for About page
export default function AboutHeroSection() {
  return (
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
  );
}
