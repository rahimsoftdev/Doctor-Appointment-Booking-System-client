"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiFileText,
  FiMapPin,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import {
  approveDoctorApplication,
  fetchDoctorApplications,
  rejectDoctorApplication,
} from "@/service/doctorApplicationService";

const STATUS_TABS = [
  { label: "Pending", value: "Pending" },
  { label: "Approved", value: "Approved" },
  { label: "Rejected", value: "Rejected" },
  { label: "All", value: "all" },
];

const VALID_TAB_VALUES = new Set(["Pending", "Approved", "Rejected", "all"]);

const STATUS_BADGE_CLASSES = {
  Pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Approved: "border-secondary/25 bg-secondary-soft text-secondary",
  Rejected: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
};

// Shows applicant image or falls back to the uppercase first letter of their name
function ApplicantAvatar({ name, image }) {
  const [hasError, setHasError] = useState(false);
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || "D";

  if (image && !hasError) {
    return (
      <Image
        src={image}
        alt={name || "Applicant"}
        width={40}
        height={40}
        unoptimized
        onError={() => setHasError(true)}
        className="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
      />
    );
  }

  return (
    <span
      aria-label={name || "Applicant"}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-sm font-bold text-primary"
    >
      {initial}
    </span>
  );
}

// Responsive Admin workspace with URL query-param persistence & confirmation modal
export default function DoctorApplicationsManager() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawStatus = searchParams.get("status");
  const statusFilter = VALID_TAB_VALUES.has(rawStatus) ? rawStatus : "Pending";
  const apiStatus = statusFilter === "all" ? "" : statusFilter;

  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [expandedId, setExpandedId] = useState("");

  // Confirmation modal state: { type: "approve" | "reject", application } | null
  const [confirmModal, setConfirmModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const updateQueryParams = useCallback(
    (nextStatus, nextPage) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("status", nextStatus);
      if (nextPage > 1) {
        params.set("page", String(nextPage));
      } else {
        params.delete("page");
      }

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams]
  );

  const loadApplications = useCallback(async (targetApiStatus, targetPage) => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchDoctorApplications({
        status: targetApiStatus,
        page: targetPage,
        limit: 10,
      });
      setApplications(data?.applications || []);
      setPagination(
        data?.pagination || {
          total: 0,
          page: targetPage,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to load doctor applications. Please try again."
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
        const data = await fetchDoctorApplications({
          status: apiStatus,
          page,
          limit: 10,
        });
        if (!active) return;
        setApplications(data?.applications || []);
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
            "Failed to load doctor applications. Please try again."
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
  }, [apiStatus, page]);

  // Lock background page scrolling and handle Escape while confirmation modal is open
  useEffect(() => {
    if (!confirmModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSubmittingAction) {
        setConfirmModal(null);
        setRejectionReason("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [confirmModal, isSubmittingAction]);

  const handleFilterChange = (nextStatus) => {
    setExpandedId("");
    updateQueryParams(nextStatus, 1);
  };

  const handlePageChange = (nextPage) => {
    setExpandedId("");
    updateQueryParams(statusFilter, nextPage);
  };

  const openApproveModal = (application) => {
    setRejectionReason("");
    setConfirmModal({ type: "approve", application });
  };

  const openRejectModal = (application) => {
    setRejectionReason("");
    setConfirmModal({ type: "reject", application });
  };

  const closeModal = () => {
    if (isSubmittingAction) return;
    setConfirmModal(null);
    setRejectionReason("");
  };

  const handleConfirmAction = async () => {
    if (!confirmModal?.application) return;

    const appId = confirmModal.application.id || confirmModal.application._id;
    setIsSubmittingAction(true);
    setError("");
    setFeedback("");

    try {
      if (confirmModal.type === "approve") {
        const data = await approveDoctorApplication(appId);
        setFeedback(
          data?.message || "Application approved and doctor profile created."
        );
      } else {
        const data = await rejectDoctorApplication(
          appId,
          rejectionReason.trim()
        );
        setFeedback(data?.message || "Doctor application rejected.");
      }

      setConfirmModal(null);
      setRejectionReason("");
      await loadApplications(apiStatus, page);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not complete this action. Please try again."
      );
      setConfirmModal(null);
    } finally {
      setIsSubmittingAction(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Header & Filter Bar */}
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
                Doctor Applications
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Verify credentials and approve applicants to unlock Doctor access.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadApplications(apiStatus, page)}
              disabled={loading}
              aria-label="Refresh applications"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer sm:w-auto"
            >
              <FiRefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
            <div className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-background p-1 sm:inline-flex">
              {STATUS_TABS.map((tab) => {
                const isActive = statusFilter === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => handleFilterChange(tab.value)}
                    className={`rounded-lg px-2 py-1.5 text-center text-xs font-semibold transition-colors cursor-pointer sm:px-3.5 ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-medium text-muted-foreground">
              Total {apiStatus ? apiStatus.toLowerCase() : "applications"}:{" "}
              <span className="font-bold text-foreground">
                {pagination.total}
              </span>
            </p>
          </div>
        </div>

        {/* Feedback & Error Alerts */}
        {feedback && (
          <div className="flex items-center gap-2.5 rounded-xl border border-secondary/30 bg-secondary-soft px-4 py-3 text-xs font-medium text-secondary sm:text-sm">
            <FiCheckCircle className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500 sm:text-sm">
            <div className="flex items-center gap-2">
              <FiAlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadApplications(apiStatus, page)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-xs">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-xl bg-surface-muted"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && applications.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center shadow-xs sm:p-12">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <FiFileText className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-base font-bold text-foreground sm:text-lg">
              No {apiStatus ? apiStatus.toLowerCase() : ""} applications
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Submitted doctor applications matching this filter will appear here.
            </p>
          </div>
        )}

        {/* Mobile, Tablet & Laptop (< xl) Cards */}
        {!loading && applications.length > 0 && (
          <div className="grid grid-cols-1 gap-4 xl:hidden">
            {applications.map((item) => {
              const appId = item.id || item._id;
              const isExpanded = expandedId === appId;

              return (
                <article
                  key={appId}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ApplicantAvatar name={item.name} image={item.image} />
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-foreground sm:text-base">
                          {item.name}
                        </h2>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.email}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE_CLASSES[item.status] ||
                        "border-border bg-surface-muted text-foreground"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-border bg-background p-3 text-xs sm:grid-cols-4">
                    <div className="min-w-0">
                      <p className="text-muted-foreground">Specialty</p>
                      <p className="mt-0.5 truncate font-semibold text-primary">
                        {item.specialization}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-muted-foreground">BMDC License</p>
                      <p className="mt-0.5 truncate font-semibold text-foreground">
                        {item.licenseNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Experience</p>
                      <p className="mt-0.5 font-semibold text-foreground">
                        {item.experienceYears} Years
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Fee</p>
                      <p className="mt-0.5 font-semibold text-foreground">
                        ৳{item.consultationFee}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs font-medium text-foreground">
                    {item.qualification}
                  </p>

                  {isExpanded && (
                    <div className="mt-3 space-y-2 rounded-xl border border-border bg-background/70 p-3 text-xs">
                      <p className="flex items-start gap-1.5 text-foreground">
                        <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{item.chamberAddress}</span>
                      </p>
                      <p className="leading-relaxed text-muted-foreground">
                        {item.bio}
                      </p>
                    </div>
                  )}

                  {item.status === "Rejected" && item.rejectionReason && (
                    <p className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                      Reason: {item.rejectionReason}
                    </p>
                  )}

                  <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId((prev) => (prev === appId ? "" : appId))
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground cursor-pointer sm:w-auto"
                    >
                      <span>
                        {isExpanded ? "Hide Details" : "View Chamber & Bio"}
                      </span>
                      {isExpanded ? (
                        <FiChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <FiChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {item.status === "Pending" && (
                      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                        <button
                          type="button"
                          onClick={() => openRejectModal(item)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:border-red-500/50 hover:text-red-500 cursor-pointer"
                        >
                          <FiX className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openApproveModal(item)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
                        >
                          <FiCheck className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Large Desktop (xl+) Structured Review Table */}
        {!loading && applications.length > 0 && (
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-xs xl:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">Applicant</th>
                    <th className="px-5 py-3.5">Specialty & License</th>
                    <th className="px-5 py-3.5">Experience & Fee</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {applications.map((item) => {
                    const appId = item.id || item._id;
                    const isExpanded = expandedId === appId;

                    return (
                      <Fragment key={appId}>
                        <tr className="transition-colors hover:bg-surface-muted/30">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <ApplicantAvatar
                                name={item.name}
                                image={item.image}
                              />
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-foreground">
                                  {item.name}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {item.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                              {item.specialization}
                            </span>
                            <p className="mt-1 text-xs font-medium text-foreground">
                              {item.qualification}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              BMDC: {item.licenseNumber}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-foreground">
                              ৳{item.consultationFee}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {item.experienceYears} Years exp.
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                STATUS_BADGE_CLASSES[item.status] ||
                                "border-border bg-surface-muted text-foreground"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedId((prev) =>
                                    prev === appId ? "" : appId
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground cursor-pointer"
                              >
                                <span>{isExpanded ? "Hide" : "Details"}</span>
                                {isExpanded ? (
                                  <FiChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <FiChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>

                              {item.status === "Pending" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openRejectModal(item)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-red-500/50 hover:text-red-500 cursor-pointer"
                                  >
                                    <FiX className="h-3.5 w-3.5" />
                                    <span>Reject</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => openApproveModal(item)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer"
                                  >
                                    <FiCheck className="h-3.5 w-3.5" />
                                    <span>Approve</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-background/50">
                            <td colSpan={5} className="px-5 py-4">
                              <div className="space-y-1.5 rounded-xl border border-border bg-surface p-3.5 text-xs">
                                <p className="flex items-start gap-1.5 font-medium text-foreground">
                                  <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                                  <span>{item.chamberAddress}</span>
                                </p>
                                <p className="leading-relaxed text-muted-foreground">
                                  {item.bio}
                                </p>
                                {item.status === "Rejected" &&
                                  item.rejectionReason && (
                                    <p className="pt-1 font-medium text-red-500">
                                      Rejection Reason: {item.rejectionReason}
                                    </p>
                                  )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-xs font-semibold">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => handlePageChange(Math.max(1, page - 1))}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-foreground disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <span className="text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() =>
                handlePageChange(Math.min(pagination.totalPages, page + 1))
              }
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-foreground disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal (Blurred backdrop, scroll locked, bottom-sheet on small devices) */}
      {confirmModal && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="modal-sheet-enter w-full max-w-md rounded-t-3xl border border-border bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            {/* Mobile bottom-sheet handle */}
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <ApplicantAvatar
                  name={confirmModal.application.name}
                  image={confirmModal.application.image}
                />
                <div className="min-w-0">
                  <h2
                    id="confirm-modal-title"
                    className="text-base font-bold text-foreground sm:text-lg"
                  >
                    {confirmModal.type === "approve"
                      ? "Approve Application?"
                      : "Reject Application?"}
                  </h2>
                  <p className="truncate text-xs text-muted-foreground">
                    {confirmModal.application.name} •{" "}
                    {confirmModal.application.specialization}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmittingAction}
                aria-label="Close confirmation modal"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-foreground disabled:opacity-50 cursor-pointer"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            {confirmModal.type === "approve" ? (
              <div className="mt-4 rounded-2xl border border-border bg-background p-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Approving will upgrade{" "}
                <span className="font-semibold text-foreground">
                  {confirmModal.application.name}
                </span>
                &apos;s role to{" "}
                <span className="font-semibold text-primary">Doctor</span> and
                create their profile in the Doctors directory (BMDC:{" "}
                <span className="font-semibold text-foreground">
                  {confirmModal.application.licenseNumber}
                </span>
                ).
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Are you sure you want to reject{" "}
                  <span className="font-semibold text-foreground">
                    {confirmModal.application.name}
                  </span>
                  &apos;s application?
                </p>
                <div>
                  <label
                    htmlFor="modal-rejection-reason"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Rejection Reason (Optional)
                  </label>
                  <textarea
                    id="modal-rejection-reason"
                    rows={3}
                    maxLength={300}
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    placeholder="e.g. BMDC license number could not be verified..."
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmittingAction}
                className="rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary disabled:opacity-50 cursor-pointer sm:text-sm"
              >
                Cancel
              </button>

              {confirmModal.type === "approve" ? (
                <button
                  type="button"
                  onClick={handleConfirmAction}
                  disabled={isSubmittingAction}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer sm:text-sm"
                >
                  <FiCheck className="h-4 w-4" />
                  <span>
                    {isSubmittingAction ? "Approving..." : "Confirm Approve"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmAction}
                  disabled={isSubmittingAction}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60 cursor-pointer sm:text-sm"
                >
                  <FiX className="h-4 w-4" />
                  <span>
                    {isSubmittingAction ? "Rejecting..." : "Confirm Reject"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
