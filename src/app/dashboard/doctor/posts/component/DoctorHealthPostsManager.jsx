"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCalendar,
  FiCheckCircle,
  FiEdit2,
  FiExternalLink,
  FiFileText,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import HealthPostImage from "@/components/healthPosts/HealthPostImage";
import { HEALTH_POST_STATUS_BADGES } from "@/lib/healthPosts";
import {
  deleteHealthPost,
  fetchMyHealthPosts,
} from "@/service/healthPostService";

const STATUS_TABS = [
  { label: "All Posts", value: "" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const VALID_STATUS_VALUES = new Set(["", "approved", "rejected"]);

function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Clean doctor management workspace for precautionary posts (links to /new and /[id]/edit)
export default function DoctorHealthPostsManager() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const rawStatus = searchParams.get("status") || "";
  const statusFilter = VALID_STATUS_VALUES.has(rawStatus) ? rawStatus : "";
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const urlNotice = searchParams.get("notice") || "";
  const noticeMessage =
    urlNotice === "created"
      ? "Health precaution post published! It is now live on the public Health Alerts page."
      : urlNotice === "updated"
        ? "Health precaution post updated successfully."
        : "";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);

  const [posts, setPosts] = useState([]);
  const [counts, setCounts] = useState({ all: 0, approved: 0, rejected: 0 });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const updateQueryParams = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (!value || (key === "page" && value <= 1)) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Lock page scroll whenever delete modal is open
  useEffect(() => {
    if (!deleteTarget) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [deleteTarget]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedSearch(trimmed);
      if (trimmed !== urlSearch) {
        updateQueryParams({ search: trimmed, page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateQueryParams]);

  const loadMyPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchMyHealthPosts({
        search: debouncedSearch,
        status: statusFilter,
        page,
        limit: 8,
      });

      setPosts(data?.posts || []);
      setCounts(data?.counts || { all: 0, approved: 0, rejected: 0 });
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
          "Failed to load your precautionary posts."
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchMyHealthPosts({
          search: debouncedSearch,
          status: statusFilter,
          page,
          limit: 8,
        });

        if (!active) return;
        setPosts(data?.posts || []);
        setCounts(data?.counts || { all: 0, approved: 0, rejected: 0 });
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
            "Failed to load your precautionary posts."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, [debouncedSearch, statusFilter, page]);

  const dismissBanner = () => {
    setFeedback({ type: "", message: "" });
    if (urlNotice) {
      updateQueryParams({ notice: "" });
    }
  };

  const confirmDeletePost = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setFeedback({ type: "", message: "" });

    try {
      const postId = deleteTarget.id || deleteTarget._id;
      const data = await deleteHealthPost(postId);
      setFeedback({
        type: "success",
        message: data?.message || "Health post deleted successfully.",
      });
      setDeleteTarget(null);
      await loadMyPosts();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err?.response?.data?.message ||
          "Failed to delete health post. Please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const activeBannerMessage = feedback.message || noticeMessage;
  const activeBannerType = feedback.message ? feedback.type : "success";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <FiShield className="h-3.5 w-3.5" />
              <span>Doctor Awareness Studio</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold text-foreground sm:text-3xl">
              My Health Precaution Posts
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Educate patients with preventive alerts, possible diseases, and
              remedies. Published posts go live immediately unless rejected by
              an admin.
            </p>
          </div>

          <Link
            href="/dashboard/doctor/posts/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
          >
            <FiPlus className="h-4 w-4" />
            <span>Create New Post</span>
          </Link>
        </div>

        {/* Quick Stats Strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-background px-4 py-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Posts
            </p>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {counts.all}
            </p>
          </div>

          <div className="rounded-2xl border border-secondary/20 bg-secondary-soft/45 px-4 py-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Approved & Live
            </p>
            <p className="mt-1 text-2xl font-extrabold text-secondary">
              {counts.approved}
            </p>
          </div>

          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
              Rejected / Feedback
            </p>
            <p className="mt-1 text-2xl font-extrabold text-red-600 dark:text-red-400">
              {counts.rejected}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {activeBannerMessage && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
            activeBannerType === "error"
              ? "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300"
              : "border-secondary/25 bg-secondary-soft text-secondary"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {activeBannerType === "error" ? (
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span className="font-medium">{activeBannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Dismiss notification"
            className="opacity-75 hover:opacity-100 cursor-pointer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Status Tabs Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const isSelected = statusFilter === tab.value;
            const badgeCount =
              tab.value === ""
                ? counts.all
                : tab.value === "approved"
                  ? counts.approved
                  : counts.rejected;

            return (
              <button
                key={tab.label}
                type="button"
                onClick={() =>
                  updateQueryParams({ status: tab.value, page: 1 })
                }
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-surface-muted text-foreground"
                  }`}
                >
                  {badgeCount}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title, disease, or category..."
            aria-label="Search your health posts"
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
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-2xl border border-border bg-surface-muted"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
          <FiAlertCircle className="h-9 w-9 text-red-500" />
          <p className="mt-3 text-base font-bold text-foreground">
            Unable to load your posts
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={loadMyPosts}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && posts.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <FiFileText className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-foreground">
            {statusFilter || debouncedSearch
              ? "No matching posts found"
              : "You haven't published any health posts yet"}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {statusFilter || debouncedSearch
              ? "Try clearing your filters or searching with another keyword."
              : "Create your first precautionary health post to guide patients on disease symptoms and prevention."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {(statusFilter || debouncedSearch) && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  router.replace(pathname, { scroll: false });
                }}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            <Link
              href="/dashboard/doctor/posts/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <FiPlus className="h-4 w-4" />
              <span>Create New Post</span>
            </Link>
          </div>
        </div>
      )}

      {/* Horizontal Post Cards List */}
      {!loading && !error && posts.length > 0 && (
        <div className="space-y-4">
          {posts.map((post) => {
            const postId = post.id || post._id;
            const statusClass =
              HEALTH_POST_STATUS_BADGES[post.status] ||
              HEALTH_POST_STATUS_BADGES.approved;
            const diseases = post.possibleDiseases || [];
            const remedies = post.remedies || [];

            return (
              <article
                key={postId}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all hover:border-primary/35 hover:shadow-sm"
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  {/* Cover image */}
                  <div className="md:col-span-4 lg:col-span-3">
                    <HealthPostImage
                      src={post.image}
                      alt={post.title}
                      className="h-48 w-full object-cover md:h-full"
                      containerClassName="relative h-48 min-h-[200px] overflow-hidden bg-primary-soft/50 md:h-full"
                      badge={
                        <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                          {post.category}
                        </span>
                      }
                    />
                  </div>

                  {/* Body */}
                  <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-8 lg:col-span-9">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {post.createdAt && (
                              <span className="inline-flex items-center gap-1">
                                <FiCalendar className="h-3.5 w-3.5" />
                                <span>{formatDate(post.createdAt)}</span>
                              </span>
                            )}
                            <span>•</span>
                            <span>
                              {remedies.length}{" "}
                              {remedies.length === 1 ? "remedy" : "remedies"}
                            </span>
                          </div>
                          <h2 className="mt-1 text-lg font-bold text-foreground sm:text-xl">
                            {post.title}
                          </h2>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusClass}`}
                        >
                          {post.status === "approved" ? (
                            <FiCheckCircle className="h-3.5 w-3.5" />
                          ) : (
                            <FiAlertTriangle className="h-3.5 w-3.5" />
                          )}
                          <span>{post.status}</span>
                        </span>
                      </div>

                      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {post.description}
                      </p>

                      {/* Disease risk chips */}
                      {diseases.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            Risks:
                          </span>
                          {diseases.slice(0, 4).map((d) => (
                            <span
                              key={d}
                              className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300"
                            >
                              {d}
                            </span>
                          ))}
                          {diseases.length > 4 && (
                            <span className="rounded-md border border-border bg-surface-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                              +{diseases.length - 4} more
                            </span>
                          )}
                        </div>
                      )}

                      {/* Rejection reason callout visible to the doctor */}
                      {post.status === "rejected" && post.rejectionMessage && (
                        <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300">
                          <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
                            <FiAlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>Admin Rejection Reason</span>
                          </p>
                          <p className="mt-1 leading-relaxed">
                            {post.rejectionMessage}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Card Footer Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/dashboard/doctor/posts/${postId}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                          <span>Edit Post</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-400 cursor-pointer"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>

                      {post.status === "approved" && (
                        <Link
                          href={`/health-tips/${postId}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-soft px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        >
                          <span>View Public Alert</span>
                          <FiExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => updateQueryParams({ page: page - 1 })}
            className="rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary disabled:opacity-45 cursor-pointer"
          >
            Previous
          </button>
          <span className="px-2 text-xs font-medium text-muted-foreground">
            Page {pagination.page} / {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => updateQueryParams({ page: page + 1 })}
            className="rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary disabled:opacity-45 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-post-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-3xl border border-border bg-surface p-6 shadow-2xl sm:rounded-3xl">
            <h2
              id="delete-post-modal-title"
              className="text-lg font-bold text-foreground"
            >
              Delete Health Post?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to permanently delete{" "}
              <strong className="text-foreground">{deleteTarget.title}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary cursor-pointer"
              >
                Keep Post
              </button>
              <button
                type="button"
                onClick={confirmDeletePost}
                disabled={isDeleting}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
