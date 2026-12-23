"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { fetchDoctors } from "@/lib/api";
import { SPECIALTIES } from "@/lib/specialties";
import useAsyncData from "@/hooks/useAsyncData";
import DoctorCard from "@/components/doctors/DoctorCard";

const ITEMS_PER_PAGE = 8;
const VALID_SPECIALTIES = SPECIALTIES.map((s) => s.name);

// Clean, simple doctors listing: search, specialty filter, sort & pagination
export default function DoctorsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Keep selected specialty synced with URL query (?specialization=...)
  const rawSpec = searchParams.get("specialization") || "All";
  const specialization = VALID_SPECIALTIES.includes(rawSpec) ? rawSpec : "All";

  const { data, loading, error, retry } = useAsyncData(fetchDoctors, "doctors");
  const doctors = useMemo(() => data || [], [data]);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState("rating_desc");
  const [currentPage, setCurrentPage] = useState(1);

  // Sync specialty selection with URL query string
  const handleSelectSpecialty = (specName) => {
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (specName === "All") {
      params.delete("specialization");
    } else {
      params.set("specialization", specName);
    }
    const qs = params.toString();
    router.replace(qs ? `/doctors?${qs}` : "/doctors", { scroll: false });
  };

  // Apply search, specialty filter, and sorting
  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = doctors.filter((doc) => {
      const matchesSearch =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.specialization.toLowerCase().includes(query) ||
        doc.qualification.toLowerCase().includes(query);

      const matchesSpec =
        specialization === "All" || doc.specialization === specialization;

      return matchesSearch && matchesSpec;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "fee_asc") return a.consultationFee - b.consultationFee;
      if (sortBy === "fee_desc") return b.consultationFee - a.consultationFee;
      if (sortBy === "exp_desc") return b.experienceYears - a.experienceYears;
      return b.rating - a.rating;
    });
  }, [doctors, search, specialization, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDoctors.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDoctors = filteredDoctors.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const hasActiveFilters =
    search.trim() !== "" ||
    specialization !== "All" ||
    sortBy !== "rating_desc";

  const resetFilters = () => {
    setSearch("");
    setSortBy("rating_desc");
    setCurrentPage(1);
    router.replace("/doctors", { scroll: false });
  };

  return (
    <div className="space-y-5">
      {/* Single clean search + category + sort bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-xs sm:p-4 md:grid-cols-12">
        {/* Search input */}
        <div className="relative md:col-span-6">
          <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search doctor name or specialty..."
            aria-label="Search doctors"
            className="w-full rounded-xl border border-border bg-background py-2.5 pr-9 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCurrentPage(1);
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Specialty category dropdown (8 Home page categories) */}
        <div className="md:col-span-3">
          <select
            value={specialization}
            onChange={(e) => handleSelectSpecialty(e.target.value)}
            aria-label="Filter by medical specialty"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="All">All Specialties</option>
            {SPECIALTIES.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sort selector */}
        <div className="md:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Sort doctors"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="rating_desc">Sort: Top Rated</option>
            <option value="fee_asc">Fee: Low to High</option>
            <option value="fee_desc">Fee: High to Low</option>
            <option value="exp_desc">Most Experienced</option>
          </select>
        </div>
      </div>

      {/* Results summary & optional reset */}
      {!loading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <p>
            Showing{" "}
            <span className="font-semibold text-foreground">
              {paginatedDoctors.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {filteredDoctors.length}
            </span>{" "}
            doctors
            {specialization !== "All" && (
              <>
                {" "}
                in{" "}
                <span className="font-semibold text-primary">
                  {specialization}
                </span>
              </>
            )}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              <FiX className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-border bg-surface-muted"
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
            onClick={retry}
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
            No doctors found
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Try changing your search keyword or selecting another specialty.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            Show All Doctors
          </button>
        </div>
      )}

      {/* Doctors grid: 1 col mobile -> 2 cols tablet -> 4 cols laptop+ */}
      {!loading && !error && paginatedDoctors.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
