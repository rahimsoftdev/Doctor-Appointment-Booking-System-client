"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiFilter,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { fetchDoctors } from "@/lib/api";
import DoctorCard from "@/components/doctors/DoctorCard";

const ITEMS_PER_PAGE = 6;

const SPECIALTIES = [
  "All",
  "Cardiology",
  "Dermatology",
  "Medicine",
  "Pediatrics",
  "Neurology",
  "Orthopedics",
  "Eye Care",
  "Dental",
];

const DAYS = ["All", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

// Interactive listing view with search, filter, sort, and pagination
export default function DoctorsBrowser() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialSpec = searchParams.get("specialization") || "All";

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(initialSearch);
  const [specialization, setSpecialization] = useState(
    SPECIALTIES.includes(initialSpec) ? initialSpec : "All"
  );
  const [day, setDay] = useState("All");
  const [maxFee, setMaxFee] = useState("");
  const [sortBy, setSortBy] = useState("rating_desc");
  const [currentPage, setCurrentPage] = useState(1);

  const loadDoctors = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchDoctors();
      setDoctors(data);
    } catch {
      setError("Could not load doctors list. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  // Apply search, filters, and sorting (mirrors server-side query logic)
  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();
    const feeLimit = maxFee ? Number(maxFee) : null;

    const list = doctors.filter((doc) => {
      const matchesSearch =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.specialization.toLowerCase().includes(query) ||
        doc.qualification.toLowerCase().includes(query);

      const matchesSpec =
        specialization === "All" || doc.specialization === specialization;

      const matchesDay = day === "All" || doc.availableDays.includes(day);

      const matchesFee =
        feeLimit === null ||
        Number.isNaN(feeLimit) ||
        doc.consultationFee <= feeLimit;

      return matchesSearch && matchesSpec && matchesDay && matchesFee;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "fee_asc") return a.consultationFee - b.consultationFee;
      if (sortBy === "fee_desc") return b.consultationFee - a.consultationFee;
      if (sortBy === "exp_desc") return b.experienceYears - a.experienceYears;
      return b.rating - a.rating;
    });
  }, [doctors, search, specialization, day, maxFee, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDoctors = filteredDoctors.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const resetFilters = () => {
    setSearch("");
    setSpecialization("All");
    setDay("All");
    setMaxFee("");
    setSortBy("rating_desc");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Search, filter, and sort controls */}
      <div className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-foreground">
            <FiFilter className="h-4 w-4 text-primary" />
            <span>Search & Filter Doctors</span>
          </h2>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            <FiX className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search input */}
          <div className="relative lg:col-span-2">
            <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, degree, or specialty..."
              aria-label="Search doctors"
              className="w-full rounded-xl border border-border bg-background py-2.5 pr-3 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {/* Specialization filter */}
          <select
            value={specialization}
            onChange={(e) => {
              setSpecialization(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by specialization"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            {SPECIALTIES.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Specialties" : item}
              </option>
            ))}
          </select>

          {/* Day & Max Fee */}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={day}
              onChange={(e) => {
                setDay(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by available day"
              className="w-full rounded-xl border border-border bg-background px-2.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? "Any Day" : d}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              value={maxFee}
              onChange={(e) => {
                setMaxFee(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Max ৳"
              aria-label="Maximum consultation fee"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Sort doctors"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="rating_desc">Top Rated</option>
            <option value="fee_asc">Fee: Low to High</option>
            <option value="fee_desc">Fee: High to Low</option>
            <option value="exp_desc">Experience: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      {!loading && !error && (
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-semibold text-foreground">
            {paginatedDoctors.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-foreground">
            {filteredDoctors.length}
          </span>{" "}
          specialists
        </p>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center">
          <FiAlertCircle className="h-10 w-10 text-red-500" />
          <p className="mt-3 text-base font-semibold text-foreground">
            {error}
          </p>
          <button
            type="button"
            onClick={loadDoctors}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredDoctors.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center">
          <FiSearch className="h-10 w-10 text-muted-foreground" />
          <h3 className="mt-3 text-lg font-bold text-foreground">
            No doctors match your filters
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Try clearing some filters or searching with a different specialty or
            fee limit.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Doctors grid */}
      {!loading && !error && paginatedDoctors.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>

          {/* Pagination bar */}
          {totalPages > 1 && (
            <nav
              aria-label="Doctors pagination"
              className="flex flex-wrap items-center justify-center gap-2 pt-4"
            >
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <FiChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const page = idx + 1;
                const isActive = page === safePage;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-10 w-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-surface text-foreground hover:border-primary"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <span>Next</span>
                <FiChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
