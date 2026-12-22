import Link from "next/link";
import {
  FaBaby,
  FaBone,
  FaBrain,
  FaEye,
  FaHeartbeat,
  FaStethoscope,
  FaTooth,
  FaUserMd,
} from "react-icons/fa";

// Specialties map directly to /doctors?specialization= filter
const SPECIALTIES = [
  {
    name: "Cardiology",
    description: "Heart & blood pressure care",
    icon: FaHeartbeat,
  },
  {
    name: "Dermatology",
    description: "Skin, hair & allergy treatment",
    icon: FaUserMd,
  },
  {
    name: "Medicine",
    description: "General & internal physicians",
    icon: FaStethoscope,
  },
  {
    name: "Pediatrics",
    description: "Newborn & child healthcare",
    icon: FaBaby,
  },
  {
    name: "Neurology",
    description: "Brain, nerve & migraine care",
    icon: FaBrain,
  },
  {
    name: "Orthopedics",
    description: "Bone, joint & spine care",
    icon: FaBone,
  },
  {
    name: "Eye Care",
    description: "Vision & ophthalmology exams",
    icon: FaEye,
  },
  {
    name: "Dental",
    description: "Oral health & dental surgery",
    icon: FaTooth,
  },
];

export default function SpecialtiesSection() {
  return (
    <section className="section-gap">
      <div className="app-container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
              Departments
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
              Browse by Medical Specialty
            </h2>
          </div>
          <Link
            href="/doctors"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all specialists →
          </Link>
        </div>

        {/* Responsive grid: 1 col xs -> 2 cols sm -> 4 cols lg */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SPECIALTIES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={`/doctors?specialization=${encodeURIComponent(item.name)}`}
                className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-sm sm:p-5"
              >
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-foreground group-hover:text-primary">
                    {item.name}
                  </h3>
                  <p className="truncate text-xs text-muted-foreground sm:text-sm">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
