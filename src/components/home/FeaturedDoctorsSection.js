"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiAlertCircle, FiArrowRight, FiRefreshCw } from "react-icons/fi";
import { fetchDoctors } from "@/lib/api";
import DoctorCard from "@/components/doctors/DoctorCard";

// Displays top 6 featured doctors fetched via Axios from /data/doctors.json
export default function FeaturedDoctorsSection() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDoctors = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchDoctors();
      setDoctors(data.slice(0, 6));
    } catch {
      setError("Failed to load featured doctors. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  return (
    <section className="section-gap border-y border-border bg-surface">
      <div className="app-container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary sm:text-sm">
              Top Rated Specialists
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
              Featured Doctors
            </h2>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>See all doctors</span>
            <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Loading skeleton state */}
        {loading && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted p-6"
              />
            ))}
          </div>
        )}

        {/* Error state with retry */}
        {!loading && error && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-border bg-background p-8 text-center">
            <FiAlertCircle className="h-10 w-10 text-red-500" />
            <p className="mt-3 text-sm font-medium text-foreground">{error}</p>
            <button
              type="button"
              onClick={loadDoctors}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
            >
              <FiRefreshCw className="h-4 w-4" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Doctors grid */}
        {!loading && !error && doctors.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 rounded-xl border border-primary bg-primary-soft px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <span>Browse All Specialists</span>
            <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
