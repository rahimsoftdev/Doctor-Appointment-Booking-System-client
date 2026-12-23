import Link from "next/link";
import { FaCheckCircle, FaStar } from "react-icons/fa";
import { FiArrowRight, FiCalendar, FiMapPin } from "react-icons/fi";

// Reusable doctor summary card for Home and Doctors listing pages
export default function DoctorCard({ doctor }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md sm:p-6">
      <div>
        {/* Doctor avatar, verified badge & specialization */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-lg font-bold text-primary">
              {doctor.initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-base font-bold text-foreground sm:text-lg">
                  {doctor.name}
                </h3>
                <FaCheckCircle
                  className="h-4 w-4 shrink-0 text-secondary"
                  title="Verified Specialist"
                />
              </div>
              <p className="truncate text-xs text-muted-foreground sm:text-sm">
                {doctor.qualification}
              </p>
            </div>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-foreground">
            <FaStar className="h-3.5 w-3.5 text-amber-500" />
            <span>{doctor.rating}</span>
          </div>
        </div>

        {/* Specialty & experience tags */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary">
            {doctor.specialization}
          </span>
          <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            {doctor.experienceYears}+ Years Exp.
          </span>
        </div>

        {/* Chamber location & available days */}
        <div className="mt-4 space-y-2 text-xs text-muted-foreground sm:text-sm">
          <p className="flex items-start gap-2">
            <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span className="line-clamp-1">{doctor.chamberAddress}</span>
          </p>
          <p className="flex items-center gap-2">
            <FiCalendar className="h-4 w-4 shrink-0 text-secondary" />
            <span className="truncate">
              Available: {doctor.availableDays.join(", ")}
            </span>
          </p>
        </div>
      </div>

      {/* Footer: consultation fee & booking CTA */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
        <div>
          <span className="block text-xs text-muted-foreground">
            Consultation Fee
          </span>
          <span className="text-base font-bold text-primary sm:text-lg">
            ৳{doctor.consultationFee}
          </span>
        </div>

        <Link
          href={`/doctors/${doctor.id}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:text-sm"
        >
          <span>View & Book</span>
          <FiArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
