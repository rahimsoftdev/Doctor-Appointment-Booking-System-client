"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiX,
} from "react-icons/fi";
import HealthPostImage from "@/components/healthPosts/HealthPostImage";
import { HEALTH_POST_CATEGORIES } from "@/lib/healthPosts";
import { fetchPublicHealthPosts } from "@/service/healthPostService";

const ITEMS_PER_PAGE = 9;

const SORT_OPTIONS = {
  newest: { sortBy: "createdAt", order: "desc" },
  oldest: { sortBy: "createdAt", order: "asc" },
  title_asc: { sortBy: "title", order: "asc" },
};

// Public server-side precautionary health posts listing
export default function HealthPostsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawCategory = searchParams.get("category") || "All";
  const category = HEALTH_POST_CATEGORIES.includes(rawCategory)
    ? rawCategory
    : "All";

  const rawSort = searchParams.get("sort") || "newest";
  const sortKey = SORT_OPTIONS[rawSort] ? rawSort : "newest";

  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const urlSearch = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);

  const [posts, setPosts] = useState([]);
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
      router.replace(qs ? `/health-tips?${qs}` : "/health-tips", {
        scroll: false,
      });
    },
    [router, searchParams]
  );

  // Debounce search input before calling backend & updating URL query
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

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const sortConfig = SORT_OPTIONS[sortKey] || SORT_OPTIONS.newest;
      const data = await fetchPublicHealthPosts({
        search: debouncedSearch,
        category: category === "All" ? "" : category,
        sortBy: sortConfig.sortBy,
        order: sortConfig.order,
        page,
        limit: ITEMS_PER_PAGE,
      });

      setPosts(data?.posts || []);
      setPagination(
        data?.pagination || {
          total: 0,
          page,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to load precautionary posts. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, sortKey, page]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const sortConfig = SORT_OPTIONS[sortKey] || SORT_OPTIONS.newest;
        const data = await fetchPublicHealthPosts({
          search: debouncedSearch,
          category: category === "All" ? "" : category,
          sortBy: sortConfig.sortBy,
          order: sortConfig.order,
          page,
          limit: ITEMS_PER_PAGE,
        });

        if (!active) return;
        setPosts(data?.posts || []);
        setPagination(
          data?.pagination || {
            total: 0,
            page,
            totalPages: 1,
          }
        );
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Failed to load precautionary posts. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, sortKey, page]);

  const clearAllFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    router.replace("/health-tips", { scroll: false });
  };

  const hasActiveFilters = Boolean(
    debouncedSearch || category !== "All" || sortKey !== "newest"
  );

  return (
    <div className="space-y-6">
      {/* Search, category & sort bar */}
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, disease risk, prevention, or doctor name..."
              aria-label="Search precautionary health posts"
              className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <FiX className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={sortKey}
              onChange={(e) =>
                updateUrlParams({ sort: e.target.value, page: 1 })
              }
              aria-label="Sort health posts"
              className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
            >
              <option value="newest">Sort: Latest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="title_asc">Sort: Title (A-Z)</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-xl border border-border px-3.5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {["All", ...HEALTH_POST_CATEGORIES].map((cat) => {
            const isSelected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateUrlParams({ category: cat, page: 1 })}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      {!loading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground sm:text-sm">
          <span>
            Showing{" "}
            <strong className="font-semibold text-foreground">
              {posts.length}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold text-foreground">
              {pagination.total}
            </strong>{" "}
            approved health alert{pagination.total === 1 ? "" : "s"}
          </span>
          {pagination.totalPages > 1 && (
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
          )}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-border bg-surface p-4"
            >
              <div className="h-44 animate-pulse rounded-xl bg-surface-muted" />
              <div className="mt-4 space-y-2.5">
                <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />
                <div className="h-5 w-full animate-pulse rounded bg-surface-muted" />
                <div className="h-14 w-full animate-pulse rounded bg-surface-muted" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
          <FiAlertCircle className="h-9 w-9 text-red-500" />
          <p className="mt-3 text-base font-semibold text-foreground">
            Unable to load health alerts
          </p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={loadPosts}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && posts.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
          <FiShield className="h-9 w-9 text-primary" />
          <p className="mt-3 text-base font-bold text-foreground">
            No matching precautionary posts found
          </p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Try another keyword or clear your category filter to view all health
            alerts.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
            >
              Show All Alerts
            </button>
          )}
        </div>
      )}

      {/* Posts card grid */}
      {!loading && !error && posts.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const postId = post.id || post._id;
              const diseases = post.possibleDiseases || [];
              const visibleDiseases = diseases.slice(0, 3);
              const extraDiseaseCount =
                diseases.length > 3 ? diseases.length - 3 : 0;

              return (
                <article
                  key={postId}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <HealthPostImage
                    src={post.image}
                    alt={post.title}
                    className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    containerClassName="relative h-48 overflow-hidden bg-primary-soft/50"
                    badge={
                      <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        {post.category}
                      </span>
                    }
                  />

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="line-clamp-2 text-base font-bold text-foreground sm:text-lg">
                      {post.title}
                    </h2>

                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {post.description}
                    </p>

                    {/* Possible Diseases tags */}
                    {visibleDiseases.length > 0 && (
                      <div className="mt-4 space-y-1.5">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                          <FiAlertTriangle className="h-3.5 w-3.5" />
                          <span>Possible Diseases</span>
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {visibleDiseases.map((disease) => (
                            <span
                              key={disease}
                              className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300"
                            >
                              {disease}
                            </span>
                          ))}
                          {extraDiseaseCount > 0 && (
                            <span className="rounded-md border border-border bg-surface-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                              +{extraDiseaseCount} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between gap-3 border-t border-border pt-3.5">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-foreground">
                            {post.doctorName}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {post.doctorSpecialization || "Verified Specialist"}
                          </p>
                        </div>

                        <Link
                          href={`/health-tips/${postId}`}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary-soft px-3 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        >
                          <span>Details</span>
                          <FiArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateUrlParams({ page: page - 1 })}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <FiChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <span className="px-3 text-sm font-medium text-muted-foreground">
                Page {pagination.page} / {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => updateUrlParams({ page: page + 1 })}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <FiChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
