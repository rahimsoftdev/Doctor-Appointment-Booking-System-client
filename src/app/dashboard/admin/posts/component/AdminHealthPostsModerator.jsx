"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiExternalLink,
  FiFileText,
  FiRefreshCw,
  FiSearch,
  FiSlash,
  FiX,
} from "react-icons/fi";
import HealthPostImage from "@/components/healthPosts/HealthPostImage";
import {
  HEALTH_POST_CATEGORIES,
  HEALTH_POST_STATUS_BADGES,
} from "@/lib/healthPosts";
import {
  fetchAdminHealthPosts,
  updateHealthPostModerationStatus,
} from "@/service/healthPostService";

const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const VALID_STATUS_VALUES = new Set(["", "approved", "rejected"]);

// Admin moderation page for reviewing doctor precautionary posts (approve / reject with message)
export default function AdminHealthPostsModerator() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const rawStatus = searchParams.get("status") || "";
  const statusFilter = VALID_STATUS_VALUES.has(rawStatus) ? rawStatus : "";
  const rawCategory = searchParams.get("category") || "All";
  const categoryFilter = HEALTH_POST_CATEGORIES.includes(rawCategory)
    ? rawCategory
    : "All";
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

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

  // Moderation confirmation modal state ({ post, targetStatus: "approved" | "rejected" })
  const [moderationModal, setModerationModal] = useState(null);
  const [rejectionMessage, setRejectionMessage] = useState("");
  const [modalError, setModalError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const updateQueryParams = useCallback(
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
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Lock page scroll while moderation modal is open
  useEffect(() => {
    if (!moderationModal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [moderationModal]);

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

  const loadAdminPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchAdminHealthPosts({
        search: debouncedSearch,
        status: statusFilter,
        category: categoryFilter === "All" ? "" : categoryFilter,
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
          "Failed to load health posts for moderation."
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, categoryFilter, page]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchAdminHealthPosts({
          search: debouncedSearch,
          status: statusFilter,
          category: categoryFilter === "All" ? "" : categoryFilter,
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
            "Failed to load health posts for moderation."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, [debouncedSearch, statusFilter, categoryFilter, page]);

  const openModerationModal = (post, targetStatus) => {
    setModerationModal({ post, targetStatus });
    setRejectionMessage(
      targetStatus === "rejected" ? post.rejectionMessage || "" : ""
    );
    setModalError("");
  };

  const closeModerationModal = () => {
    if (isUpdating) return;
    setModerationModal(null);
    setRejectionMessage("");
    setModalError("");
  };

  const handleConfirmModeration = async () => {
    if (!moderationModal) return;

    const { post, targetStatus } = moderationModal;
    const trimmedMessage = rejectionMessage.trim();

    if (targetStatus === "rejected" && trimmedMessage.length < 5) {
      setModalError(
        "Please write a clear rejection reason (at least 5 characters) for the doctor."
      );
      return;
    }

    setIsUpdating(true);
    setModalError("");
    setFeedback({ type: "", message: "" });

    try {
      const postId = post.id || post._id;
      const data = await updateHealthPostModerationStatus(postId, {
        status: targetStatus,
        rejectionMessage: targetStatus === "rejected" ? trimmedMessage : "",
      });

      setFeedback({
        type: "success",
        message:
          data?.message ||
          `Post marked as ${targetStatus}.`,
      });
      setModerationModal(null);
      setRejectionMessage("");
      await loadAdminPosts();
    } catch (err) {
      setModalError(
        err?.response?.data?.message ||
          "Could not update post status. Please try again."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Content Moderation
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
          Doctor Health Posts
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review doctor-published health precaution posts. Reject misleading or
          incomplete posts with a message, or re-approve them anytime.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300"
              : "border-secondary/25 bg-secondary-soft text-secondary"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === "error" ? (
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback({ type: "", message: "" })}
            aria-label="Dismiss notification"
            className="opacity-75 hover:opacity-100 cursor-pointer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => {
              const isSelected = statusFilter === tab.value;
              const countValue =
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
                    {countValue}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <select
              value={categoryFilter}
              onChange={(e) =>
                updateQueryParams({ category: e.target.value, page: 1 })
              }
              aria-label="Filter by category"
              className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground outline-none focus:border-primary"
            >
              <option value="All">All Categories</option>
              {HEALTH_POST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title or doctor..."
                aria-label="Search posts"
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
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
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-border bg-surface-muted"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
          <FiAlertCircle className="h-9 w-9 text-red-500" />
          <p className="mt-3 text-base font-bold text-foreground">
            Unable to load posts
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={loadAdminPosts}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && posts.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
          <FiFileText className="h-9 w-9 text-primary" />
          <p className="mt-3 text-base font-bold text-foreground">
            No health posts match your filter
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try switching the status tab or clearing search filters.
          </p>
        </div>
      )}

      {/* Moderation Post Cards */}
      {!loading && !error && posts.length > 0 && (
        <div className="space-y-4">
          {posts.map((post) => {
            const postId = post.id || post._id;
            const statusClass =
              HEALTH_POST_STATUS_BADGES[post.status] ||
              HEALTH_POST_STATUS_BADGES.approved;

            return (
              <article
                key={postId}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-4 lg:col-span-3">
                    <HealthPostImage
                      src={post.image}
                      alt={post.title}
                      className="h-48 w-full object-cover md:h-full"
                      containerClassName="relative h-48 md:h-full min-h-[190px] overflow-hidden bg-primary-soft/50"
                      badge={
                        <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                          {post.category}
                        </span>
                      }
                    />
                  </div>

                  <div className="flex flex-col justify-between p-5 md:col-span-8 lg:col-span-9">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-bold text-foreground">
                            {post.title}
                          </h2>
                          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                            By{" "}
                            <strong className="text-foreground">
                              {post.doctorName}
                            </strong>{" "}
                            • {post.doctorSpecialization || "Specialist"}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusClass}`}
                        >
                          {post.status}
                        </span>
                      </div>

                      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                        {post.description}
                      </p>

                      {/* Diseases & Remedies summary */}
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs">
                          <span className="font-bold text-amber-700 dark:text-amber-300">
                            Possible Diseases:{" "}
                          </span>
                          <span className="text-foreground">
                            {(post.possibleDiseases || []).join(", ")}
                          </span>
                        </div>
                        <div className="rounded-xl border border-secondary/20 bg-secondary-soft/40 px-3 py-2 text-xs">
                          <span className="font-bold text-secondary">
                            Remedies:{" "}
                          </span>
                          <span className="line-clamp-1 text-foreground">
                            {(post.remedies || []).join(" • ")}
                          </span>
                        </div>
                      </div>

                      {post.status === "rejected" && post.rejectionMessage && (
                        <div className="mt-3 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                          <span className="inline-flex items-center gap-1.5 font-bold">
                            <FiAlertTriangle className="h-3.5 w-3.5" />
                            <span>Rejection Message:</span>
                          </span>{" "}
                          {post.rejectionMessage}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {post.status !== "approved" && (
                          <button
                            type="button"
                            onClick={() =>
                              openModerationModal(post, "approved")
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                          >
                            <FiCheckCircle className="h-3.5 w-3.5" />
                            <span>Approve Post</span>
                          </button>
                        )}

                        {post.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() =>
                              openModerationModal(post, "rejected")
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-400 cursor-pointer"
                          >
                            <FiSlash className="h-3.5 w-3.5" />
                            <span>Reject with Message</span>
                          </button>
                        )}
                      </div>

                      {post.status === "approved" && (
                        <Link
                          href={`/health-tips/${postId}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                        >
                          <span>View Public Post</span>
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

      {/* Approve / Reject Confirmation Modal */}
      {moderationModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="moderate-post-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-3xl border border-border bg-surface p-6 shadow-2xl sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <h2
                id="moderate-post-modal-title"
                className="text-lg font-bold text-foreground"
              >
                {moderationModal.targetStatus === "rejected"
                  ? "Reject Health Post"
                  : "Approve Health Post"}
              </h2>
              <button
                type="button"
                onClick={closeModerationModal}
                aria-label="Close modal"
                className="rounded-lg border border-border p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              {moderationModal.targetStatus === "rejected" ? (
                <>
                  Rejecting{" "}
                  <strong className="text-foreground">
                    {moderationModal.post.title}
                  </strong>{" "}
                  will hide it from the public Health Alerts page and show your
                  message to the doctor.
                </>
              ) : (
                <>
                  Approving{" "}
                  <strong className="text-foreground">
                    {moderationModal.post.title}
                  </strong>{" "}
                  will publish it on the public Health Alerts page and clear any
                  previous rejection message.
                </>
              )}
            </p>

            {moderationModal.targetStatus === "rejected" && (
              <div className="mt-4">
                <label
                  htmlFor="rejection-message-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-foreground"
                >
                  Rejection Message for Doctor
                </label>
                <textarea
                  id="rejection-message-input"
                  rows={3}
                  value={rejectionMessage}
                  onChange={(e) => setRejectionMessage(e.target.value)}
                  placeholder="Explain why this post is rejected (e.g., please clarify medical disclaimer or dosage advice)..."
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            )}

            {modalError && (
              <p className="mt-2 text-xs font-medium text-red-500">
                {modalError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeModerationModal}
                disabled={isUpdating}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmModeration}
                disabled={isUpdating}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer ${
                  moderationModal.targetStatus === "rejected"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-secondary hover:opacity-90"
                }`}
              >
                {isUpdating
                  ? "Updating..."
                  : moderationModal.targetStatus === "rejected"
                    ? "Confirm Reject"
                    : "Confirm Approve"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
