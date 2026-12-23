"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiFileText,
  FiMapPin,
  FiRefreshCw,
  FiUser,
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
  { label: "All", value: "" },
];

const STATUS_BADGE_CLASSES = {
  Pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Approved: "border-secondary/25 bg-secondary-soft text-secondary",
  Rejected: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
};

// Redesigned Admin workspace: clean desktop review table + mobile cards + inline expand/reject
export default function DoctorApplicationsManager() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState("Pending");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [actionId, setActionId] = useState("");
  const [expandedId, setExpandedId] = useState("");
  const [rejectingId, setRejectingId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const loadApplications = useCallback(async (targetStatus, targetPage) => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchDoctorApplications({
        status: targetStatus,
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
          status: statusFilter,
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
  }, [statusFilter, page]);

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
    setExpandedId("");
    setRejectingId("");
    setRejectionReason("");
  };

  const handleApprove = async (applicationId) => {
    setActionId(applicationId);
    setError("");
    setFeedback("");

    try {
      const data = await approveDoctorApplication(applicationId);
      setFeedback(
        data?.message || "Application approved and doctor profile created."
      );
      await loadApplications(statusFilter, page);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not approve application. Please try again."
      );
    } finally {
      setActionId("");
    }
  };

  const handleRejectSubmit = async (applicationId) => {
    setActionId(applicationId);
    setError("");
    setFeedback("");

    try {
      const data = await rejectDoctorApplication(
        applicationId,
        rejectionReason.trim()
      );
      setRejectingId("");
      setRejectionReason("");
      setFeedback(data?.message || "Doctor application rejected.");
      await loadApplications(statusFilter, page);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not reject application. Please try again."
      );
    } finally {
      setActionId("");
    }
  };

  const renderAvatar = (item) =>
    item.image ? (
      <Image
        src={item.image}
        alt={item.name}
        width={40}
        height={40}
        unoptimized
        className="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
      />
    ) : (
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
        <FiUser className="h-4 w-4" />
      </span>
    );

  const renderRejectPanel = (appId, isBusy) => (
    <div className="space-y-2.5 rounded-xl border border-red-500/25 bg-red-500/5 p-3.5">
      <label className="block text-xs font-semibold text-foreground">
        Reason for rejection (optional)
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={rejectionReason}
          onChange={(event) => setRejectionReason(event.target.value)}
          placeholder="e.g. Invalid BMDC license number"
          maxLength={300}
          className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-red-500 focus:outline-none sm:text-sm"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleRejectSubmit(appId)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60 cursor-pointer"
          >
            <FiX className="h-3.5 w-3.5" />
            <span>{isBusy ? "Rejecting..." : "Confirm Reject"}</span>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              setRejectingId("");
              setRejectionReason("");
            }}
            className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
            Doctor Applications
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Verify credentials and approve applicants to unlock Doctor access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Filter Tabs */}
          <div className="inline-flex rounded-xl border border-border bg-background p-1">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => handleFilterChange(tab.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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

          <button
            type="button"
            onClick={() => loadApplications(statusFilter, page)}
            disabled={loading}
            aria-label="Refresh applications"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
          >
            <FiRefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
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
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500 sm:text-sm">
          <div className="flex items-center gap-2">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadApplications(statusFilter, page)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-xs">
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-surface-muted"
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && applications.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-12 text-center shadow-xs">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <FiFileText className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground sm:text-lg">
            No {statusFilter ? statusFilter.toLowerCase() : ""} applications
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Submitted doctor applications matching this filter will appear here.
          </p>
        </div>
      )}

      {/* Mobile & Tablet Compact Card List */}
      {!loading && applications.length > 0 && (
        <div className="space-y-3 lg:hidden">
          {applications.map((item) => {
            const appId = item.id || item._id;
            const isBusy = actionId === appId;
            const isRejectOpen = rejectingId === appId;

            return (
              <article
                key={appId}
                className="rounded-2xl border border-border bg-surface p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {renderAvatar(item)}
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-foreground">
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

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg bg-primary-soft px-2.5 py-1 font-semibold text-primary">
                    {item.specialization}
                  </span>
                  <span className="rounded-lg bg-surface-muted px-2.5 py-1 font-medium text-foreground">
                    {item.licenseNumber}
                  </span>
                  <span className="rounded-lg bg-surface-muted px-2.5 py-1 font-medium text-foreground">
                    {item.experienceYears} yrs • ৳{item.consultationFee}
                  </span>
                </div>

                <p className="mt-3 text-xs font-medium text-foreground">
                  {item.qualification}
                </p>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                  <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>{item.chamberAddress}</span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.bio}
                </p>

                {item.status === "Rejected" && item.rejectionReason && (
                  <p className="mt-2.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                    Reason: {item.rejectionReason}
                  </p>
                )}

                {item.status === "Pending" && (
                  <div className="mt-3.5 border-t border-border pt-3">
                    {isRejectOpen ? (
                      renderRejectPanel(appId, isBusy)
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectingId(appId);
                            setRejectionReason("");
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background py-2 text-xs font-semibold text-foreground hover:border-red-500/50 hover:text-red-500 disabled:opacity-60 cursor-pointer"
                        >
                          <FiX className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleApprove(appId)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                        >
                          <FiCheck className="h-3.5 w-3.5" />
                          <span>{isBusy ? "Approving..." : "Approve"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Desktop Structured Review Table */}
      {!loading && applications.length > 0 && (
        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-xs lg:block">
          <div className="border-b border-border bg-surface-muted/40 px-5 py-3 text-xs font-medium text-muted-foreground">
            Showing {applications.length} of {pagination.total} applications
          </div>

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
                  const isBusy = actionId === appId;
                  const isExpanded = expandedId === appId;
                  const isRejectOpen = rejectingId === appId;

                  return (
                    <tr
                      key={appId}
                      className="group transition-colors hover:bg-surface-muted/30"
                    >
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-center gap-3">
                          {renderAvatar(item)}
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {item.email}
                            </p>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-3 space-y-1.5 rounded-xl border border-border bg-background p-3 text-xs">
                            <p className="flex items-start gap-1.5 text-foreground">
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
                        )}

                        {isRejectOpen && (
                          <div className="mt-3">
                            {renderRejectPanel(appId, isBusy)}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 align-top">
                        <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                          {item.specialization}
                        </span>
                        <p className="mt-1.5 text-xs font-medium text-foreground">
                          {item.qualification}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          BMDC: {item.licenseNumber}
                        </p>
                      </td>

                      <td className="px-5 py-4 align-top">
                        <p className="font-semibold text-foreground">
                          ৳{item.consultationFee}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.experienceYears} Years exp.
                        </p>
                      </td>

                      <td className="px-5 py-4 align-top">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE_CLASSES[item.status] ||
                            "border-border bg-surface-muted text-foreground"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 align-top text-right">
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

                          {item.status === "Pending" && !isRejectOpen && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setRejectingId(appId);
                                  setRejectionReason("");
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-red-500/50 hover:text-red-500 disabled:opacity-60 cursor-pointer"
                              >
                                <FiX className="h-3.5 w-3.5" />
                                <span>Reject</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleApprove(appId)}
                                className="inline-flex items-center gap-1 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                              >
                                <FiCheck className="h-3.5 w-3.5" />
                                <span>
                                  {isBusy ? "Approving..." : "Approve"}
                                </span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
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
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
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
              setPage((prev) => Math.min(pagination.totalPages, prev + 1))
            }
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-foreground disabled:opacity-50 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
