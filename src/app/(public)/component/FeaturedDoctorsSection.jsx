"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FiAlertCircle, FiArrowRight, FiRefreshCw } from "react-icons/fi";
import { fetchPublicDoctors } from "@/service/doctorService";
import DoctorCard from "@/components/doctors/DoctorCard";

// Displays top 8 doctors from MongoDB in a 4-column grid on laptop+ devices
export default function FeaturedDoctorsSection() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchPublicDoctors({
        sortBy: "rating",
        order: "desc",
        page: 1,
        limit: 8,
      });
      setDoctors(data?.doctors || []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to load featured doctors. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchPublicDoctors({
          sortBy: "rating",
          order: "desc",
          page: 1,
          limit: 8,
        });
        if (!active) return;
        setDoctors(data?.doctors || []);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Failed to load featured doctors. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitial();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="section-gap bg-background">
      <div className="app-container">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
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
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-border bg-surface-muted p-6"
              />
            ))}
          </div>
        )}

        {/* Error state with retry */}
        {!loading && error && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-8 text-center">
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

        {/* Empty state */}
        {!loading && !error && doctors.length === 0 && (
          <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
            No doctors are available right now. Check back soon!
          </div>
        )}

        {/* Doctors grid: 1 col mobile -> 2 cols tablet -> 4 cols laptop+ */}
        {!loading && !error && doctors.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id || doctor._id} doctor={doctor} />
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
