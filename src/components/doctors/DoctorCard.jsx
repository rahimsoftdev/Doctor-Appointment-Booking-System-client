"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiCalendar, FiEye } from "react-icons/fi";

// Clean minimal doctor card: image (with safe initial fallback), name, designation, View & Book Now buttons
export default function DoctorCard({ doctor }) {
  const [imgError, setImgError] = useState(false);
  const doctorId = doctor.id || doctor._id;
  const initial = doctor.name?.trim()?.charAt(0)?.toUpperCase() || "D";
  const hasValidImage = Boolean(doctor.image) && !imgError;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
      {/* Doctor photo or clean fallback */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        {hasValidImage ? (
          <Image
            src={doctor.image}
            alt={doctor.name}
            fill
            unoptimized
            onError={() => setImgError(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-soft to-secondary-soft">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-2xl font-extrabold text-primary shadow-xs">
              {initial}
            </span>
          </div>
        )}

        {doctor.specialization && (
          <span className="absolute top-3 left-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-primary backdrop-blur-xs">
            {doctor.specialization}
          </span>
        )}
      </div>

      {/* Card body: name, designation, fee, and action buttons */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="truncate text-base font-bold text-foreground sm:text-lg">
            {doctor.name}
          </h3>
          <p className="mt-1 truncate text-xs font-medium text-secondary sm:text-sm">
            {doctor.qualification}
          </p>
          {doctor.consultationFee !== undefined && (
            <p className="mt-2 text-xs font-semibold text-muted-foreground">
              Fee:{" "}
              <span className="text-foreground">
                ৳{doctor.consultationFee}
              </span>
              {doctor.experienceYears !== undefined && (
                <> • {doctor.experienceYears} yrs exp.</>
              )}
            </p>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/doctors/${doctorId}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-2 text-xs font-semibold whitespace-nowrap text-foreground transition-colors hover:border-primary hover:text-primary xl:text-sm"
          >
            <FiEye className="h-3.5 w-3.5 shrink-0" />
            <span>View</span>
          </Link>

          <Link
            href={`/doctors/${doctorId}`}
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
