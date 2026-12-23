import Image from "next/image";
import Link from "next/link";
import { FiCalendar, FiEye } from "react-icons/fi";

// Clean minimal doctor card: image, name, designation, View & Book Now buttons
export default function DoctorCard({ doctor }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
      {/* Doctor photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <Image
          src={doctor.image}
          alt={doctor.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Card body: name, designation, and action buttons */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="truncate text-base font-bold text-foreground sm:text-lg">
            {doctor.name}
          </h3>
          <p className="mt-1 truncate text-xs font-medium text-secondary sm:text-sm">
            {doctor.qualification}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/doctors/${doctor.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-2 text-xs font-semibold whitespace-nowrap text-foreground transition-colors hover:border-primary hover:text-primary xl:text-sm"
          >
            <FiEye className="h-3.5 w-3.5 shrink-0" />
            <span>View</span>
          </Link>

          <Link
            href={`/doctors/${doctor.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-2.5 py-2 text-xs font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover xl:text-sm"
          >
            <FiCalendar className="h-3.5 w-3.5 shrink-0" />
            <span>Book Now</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
