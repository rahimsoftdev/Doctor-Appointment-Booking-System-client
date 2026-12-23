"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { fetchPublicDoctors } from "@/service/doctorService";
import { SPECIALTIES } from "@/lib/specialties";
import DoctorCard from "@/components/doctors/DoctorCard";

const ITEMS_PER_PAGE = 8;
const VALID_SPECIALTIES = SPECIALTIES.map((s) => s.name);
const WEEK_DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

const SORT_OPTIONS = {
  rating_desc: { sortBy: "rating", order: "desc" },
  fee_asc: { sortBy: "consultationFee", order: "asc" },
  fee_desc: { sortBy: "consultationFee", order: "desc" },
  exp_desc: { sortBy: "experienceYears", order: "desc" },
};

// Server-side doctors listing connected to GET /api/v1/doctors
export default function DoctorsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawSpec = searchParams.get("specialization") || "All";
  const specialization = VALID_SPECIALTIES.includes(rawSpec) ? rawSpec : "All";

  const rawDay = searchParams.get("day") || "";
  const dayFilter = WEEK_DAYS.includes(rawDay) ? rawDay : "";

  const rawSort = searchParams.get("sort") || "rating_desc";
  const sortKey = SORT_OPTIONS[rawSort] ? rawSort : "rating_desc";

  const rawPage = Number(searchParams.get("page"));
  const currentPage = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const urlSearch = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);

  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const updateUrlParams = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (!value || value === "All" || (key === "page" && value <= 1)) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      const qs = params.toString();
      router.replace(qs ? `/doctors?${qs}` : "/doctors", { scroll: false });
    },
    [router, searchParams]
  );

  // Debounce search input before calling backend API and syncing URL query
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedSearch(trimmed);
      if (trimmed !== urlSearch) {
        updateUrlParams({ search: trimmed, page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateUrlParams]);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError("");
    const { sortBy, order } = SORT_OPTIONS[sortKey];

    try {
      const data = await fetchPublicDoctors({
        search: debouncedSearch,
        specialization: specialization === "All" ? "" : specialization,
        day: dayFilter,
        sortBy,
        order,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      });

      setDoctors(data?.doctors || []);
      setPagination(
        data?.pagination || {
          total: 0,
          page: currentPage,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to load doctors. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, specialization, dayFilter, sortKey, currentPage]);

  useEffect(() => {
    let active = true;

    async function fetchDoctorsList() {
      setLoading(true);
      setError("");
      const { sortBy, order } = SORT_OPTIONS[sortKey];

      try {
        const data = await fetchPublicDoctors({
          search: debouncedSearch,
          specialization: specialization === "All" ? "" : specialization,
          day: dayFilter,
          sortBy,
          order,
          page: currentPage,
          limit: ITEMS_PER_PAGE,
        });
        if (!active) return;
        setDoctors(data?.doctors || []);
        setPagination(
          data?.pagination || {
            total: 0,
            page: currentPage,
            totalPages: 1,
          }
        );
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Failed to load doctors. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchDoctorsList();

    return () => {
      active = false;
    };
  }, [debouncedSearch, specialization, dayFilter, sortKey, currentPage]);

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    specialization !== "All" ||
    dayFilter !== "" ||
    sortKey !== "rating_desc";

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    router.replace("/doctors", { scroll: false });
  };

  return (
    <div className="space-y-5">
      {/* Search + Specialty + Day + Sort Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-xs sm:grid-cols-2 sm:p-4 lg:grid-cols-12">
        <div className="relative sm:col-span-2 lg:col-span-5">
          <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search doctor name, specialty, or chamber..."
            aria-label="Search doctors"
            className="w-full rounded-xl border border-border bg-background py-2.5 pr-9 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                updateUrlParams({ search: "", page: 1 });
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="lg:col-span-3">
          <select
            value={specialization}
            onChange={(e) =>
              updateUrlParams({ specialization: e.target.value, page: 1 })
            }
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

        <div className="lg:col-span-2">
          <select
            value={dayFilter}
            onChange={(e) => updateUrlParams({ day: e.target.value, page: 1 })}
            aria-label="Filter by available day"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="">All Days</option>
            {WEEK_DAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <select
            value={sortKey}
            onChange={(e) => updateUrlParams({ sort: e.target.value, page: 1 })}
            aria-label="Sort doctors"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="rating_desc">Top Rated</option>
            <option value="fee_asc">Fee: Low to High</option>
            <option value="fee_desc">Fee: High to Low</option>
            <option value="exp_desc">Most Experienced</option>
          </select>
        </div>
      </div>

      {/* Results summary & reset */}
      {!loading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <p>
            Showing{" "}
            <span className="font-semibold text-foreground">
              {doctors.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination.total}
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
            onClick={loadDoctors}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && doctors.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center">
          <FiSearch className="h-10 w-10 text-muted-foreground" />
          <h3 className="mt-3 text-lg font-bold text-foreground">
            No doctors found
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Try changing your search keyword or selecting another filter.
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

      {/* Doctors grid */}
      {!loading && !error && doctors.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id || doctor._id} doctor={doctor} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              aria-label="Doctors pagination"
              className="flex flex-wrap items-center justify-center gap-2 pt-4"
            >
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateUrlParams({ page: pagination.page - 1 })}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <FiChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isActive = pageNum === pagination.page;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => updateUrlParams({ page: pageNum })}
                    className={`h-10 w-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-surface text-foreground hover:border-primary"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateUrlParams({ page: pagination.page + 1 })}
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
