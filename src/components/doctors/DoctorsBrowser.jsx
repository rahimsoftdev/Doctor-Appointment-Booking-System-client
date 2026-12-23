"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiGrid,
  FiRefreshCw,
  FiSearch,
  FiSliders,
  FiX,
} from "react-icons/fi";
import { fetchDoctors } from "@/lib/api";
import { SPECIALTIES } from "@/lib/specialties";
import useAsyncData from "@/hooks/useAsyncData";
import DoctorCard from "@/components/doctors/DoctorCard";

const ITEMS_PER_PAGE = 6;
const VALID_SPECIALTIES = SPECIALTIES.map((s) => s.name);
const DAYS = ["All", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

// Doctors listing with search, Home-page category pills, day/fee filters, sort & pagination
export default function DoctorsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Keep selected category synced with URL query (?specialization=...)
  const rawSpec = searchParams.get("specialization") || "All";
  const specialization = VALID_SPECIALTIES.includes(rawSpec) ? rawSpec : "All";

  const { data, loading, error, retry } = useAsyncData(fetchDoctors, "doctors");
  const doctors = useMemo(() => data || [], [data]);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [day, setDay] = useState("All");
  const [maxFee, setMaxFee] = useState("All");
  const [sortBy, setSortBy] = useState("rating_desc");
  const [currentPage, setCurrentPage] = useState(1);

  // Count doctors per specialty for category pill badges
  const specialtyCounts = useMemo(() => {
    const counts = { All: doctors.length };
    for (const doc of doctors) {
      counts[doc.specialization] = (counts[doc.specialization] || 0) + 1;
    }
    return counts;
  }, [doctors]);

  // Update URL when user clicks a medical specialty category pill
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

  // Filter and sort doctor list (mirrors backend query parameters)
  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();
    const feeLimit = maxFee === "All" ? null : Number(maxFee);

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
        feeLimit === null || doc.consultationFee <= feeLimit;

      return matchesSearch && matchesSpec && matchesDay && matchesFee;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "fee_asc") return a.consultationFee - b.consultationFee;
      if (sortBy === "fee_desc") return b.consultationFee - a.consultationFee;
      if (sortBy === "exp_desc") return b.experienceYears - a.experienceYears;
      return b.rating - a.rating;
    });
  }, [doctors, search, specialization, day, maxFee, sortBy]);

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
    day !== "All" ||
    maxFee !== "All" ||
    sortBy !== "rating_desc";

  const resetFilters = () => {
    setSearch("");
    setDay("All");
    setMaxFee("All");
    setSortBy("rating_desc");
    setCurrentPage(1);
    router.replace("/doctors", { scroll: false });
  };

  return (
    <div className="space-y-8">
      {/* Search, specialty category pills, and filter/sort panel */}
      <div className="space-y-5 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        {/* Top row: Search input + Day + Fee + Sort */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search input with clear button */}
          <div className="relative md:col-span-5">
            <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by doctor name, degree, or specialty..."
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

          {/* Available day filter */}
          <div className="md:col-span-2">
            <select
              value={day}
              onChange={(e) => {
                setDay(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by available day"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? "Any Day" : `Day: ${d}`}
                </option>
              ))}
            </select>
          </div>

          {/* Max fee filter */}
          <div className="md:col-span-2">
            <select
              value={maxFee}
              onChange={(e) => {
                setMaxFee(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by fee"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="All">Any Fee</option>
              <option value="800">Up to ৳800</option>
              <option value="1000">Up to ৳1,000</option>
              <option value="1200">Up to ৳1,200</option>
              <option value="1500">Up to ৳1,500</option>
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
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="rating_desc">Sort: Top Rated</option>
              <option value="fee_asc">Sort: Fee Low to High</option>
              <option value="fee_desc">Sort: Fee High to Low</option>
              <option value="exp_desc">Sort: Most Experienced</option>
            </select>
          </div>
        </div>

        {/* Category pills matching Home page Browse by Medical Specialty */}
        <div className="border-t border-border pt-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <FiSliders className="h-3.5 w-3.5 text-secondary" />
              <span>Filter by Medical Specialty</span>
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <FiX className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSelectSpecialty("All")}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
                specialization === "All"
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-background text-foreground hover:border-primary/50 hover:text-primary"
              }`}
            >
              <FiGrid className="h-3.5 w-3.5" />
              <span>All Specialties</span>
              {!loading && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    specialization === "All"
                      ? "bg-white/20 text-primary-foreground"
                      : "bg-surface-muted text-muted-foreground"
                  }`}
                >
                  {specialtyCounts.All || 0}
                </span>
              )}
            </button>

            {SPECIALTIES.map((item) => {
              const Icon = item.icon;
              const isActive = specialization === item.name;
              const count = specialtyCounts[item.name] || 0;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleSelectSpecialty(item.name)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
                    isActive
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-background text-foreground hover:border-primary/50 hover:text-primary"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.name}</span>
                  {!loading && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                        isActive
                          ? "bg-white/20 text-primary-foreground"
                          : "bg-surface-muted text-muted-foreground"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results count summary */}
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
            specialists
            {specialization !== "All" && (
              <span>
                {" "}
                in{" "}
                <span className="font-semibold text-primary">
                  {specialization}
                </span>
              </span>
            )}
          </p>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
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
            No specialists matched your current search or filter criteria. Try
            selecting another specialty or clearing your filters.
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
