"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiCalendar,
  FiClock,
  FiInfo,
  FiMapPin,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import { fetchMyAppointments } from "@/service/appointmentService";

const STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "Paid" },
  { label: "Approved", value: "Approved" },
  { label: "Completed", value: "Completed" },
  { label: "Cancelled", value: "Cancelled" },
];

const VALID_STATUS_VALUES = new Set([
  "all",
  "Paid",
  "Approved",
  "Completed",
  "Cancelled",
]);

const STATUS_BADGE_CLASSES = {
  Paid: "border-primary/25 bg-primary-soft text-primary",
  Approved: "border-secondary/25 bg-secondary-soft text-secondary",
  Completed:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  Cancelled: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
};

// Patient view-only appointment history with URL query param persistence
export default function PatientAppointmentsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawStatus = searchParams.get("status");
  const statusFilter = VALID_STATUS_VALUES.has(rawStatus) ? rawStatus : "all";
  const apiStatus = statusFilter === "all" ? "" : statusFilter;

  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [appointments, setAppointments] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const updateQueryParams = useCallback(
    (nextStatus, nextPage) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextStatus === "all") {
        params.delete("status");
      } else {
        params.set("status", nextStatus);
      }

      if (nextPage > 1) {
        params.set("page", String(nextPage));
      } else {
        params.delete("page");
      }

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchMyAppointments({
        status: apiStatus,
        page,
        limit: 10,
      });
      setAppointments(data?.appointments || []);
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
          "Failed to load your appointments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [apiStatus, page]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchMyAppointments({
          status: apiStatus,
          page,
          limit: 10,
        });
        if (!active) return;
        setAppointments(data?.appointments || []);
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
            "Failed to load your appointments. Please try again."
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

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header & Filter Toolbar */}
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
              My Appointments
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Track your confirmed doctor bookings, payments, and any schedule updates.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadAppointments}
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer sm:flex-none"
            >
              <FiRefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            <Link
              href="/doctors"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:flex-none"
            >
              <FiPlus className="h-3.5 w-3.5" />
              <span>Book New Slot</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => updateQueryParams(tab.value, 1)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-muted-foreground">
            Total:{" "}
            <span className="font-bold text-foreground">
              {pagination.total}
            </span>
          </p>
        </div>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500 sm:text-sm">
          <div className="flex items-center gap-2">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadAppointments}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-xs">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl bg-surface-muted"
            />
          ))}
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center shadow-xs sm:p-12">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <FiCalendar className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground sm:text-lg">
            No {apiStatus ? apiStatus.toLowerCase() : ""} appointments found
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Book an appointment with a specialist to see it here.
          </p>
          <Link
            href="/doctors"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:text-sm"
          >
            <span>Find Doctors</span>
          </Link>
        </div>
      )}

      {/* Mobile / Tablet / Laptop Cards (< xl) */}
      {!loading && appointments.length > 0 && (
        <div className="grid grid-cols-1 gap-4 xl:hidden">
          {appointments.map((item) => {
            const aptId = item.id || item._id;
            const hasDoctorNote =
              item.statusReason ||
              item.rescheduledFrom?.date ||
              item.suggestedDate;

            return (
              <article
                key={aptId}
                className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      {item.doctorName}
                    </h2>
                    <p className="text-xs font-medium text-secondary">
                      {item.specialization}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE_CLASSES[item.status] ||
                      "border-border bg-surface-muted text-foreground"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-border bg-background p-3 text-xs sm:grid-cols-3">
                  <div>
                    <p className="text-muted-foreground">Date</p>
                    <p className="mt-0.5 flex items-center gap-1 font-semibold text-foreground">
                      <FiCalendar className="h-3.5 w-3.5 text-primary" />
                      {item.appointmentDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Time Slot</p>
                    <p className="mt-0.5 flex items-center gap-1 font-semibold text-foreground">
                      <FiClock className="h-3.5 w-3.5 text-primary" />
                      {item.timeSlot}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-muted-foreground">Fee &amp; Payment</p>
                    <p className="mt-0.5 font-semibold text-secondary">
                      ৳{item.fee} • {item.paymentStatus}
                    </p>
                  </div>
                </div>

                {item.chamberAddress && (
                  <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                    <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{item.chamberAddress}</span>
                  </p>
                )}

                <p className="mt-2 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Reason:</span>{" "}
                  {item.symptoms}
                </p>

                {hasDoctorNote && (
                  <div className="mt-3 space-y-1 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                    {item.rescheduledFrom?.date && (
                      <p className="flex items-center gap-1.5 font-semibold">
                        <FiInfo className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Date changed from {item.rescheduledFrom.date} (
                          {item.rescheduledFrom.timeSlot}) to{" "}
                          {item.appointmentDate} ({item.timeSlot})
                        </span>
                      </p>
                    )}
                    {item.statusReason && (
                      <p>
                        <span className="font-semibold">Doctor Note:</span>{" "}
                        {item.statusReason}
                      </p>
                    )}
                    {item.suggestedDate && (
                      <p>
                        <span className="font-semibold">Suggested Date:</span>{" "}
                        {item.suggestedDate}
                      </p>
                    )}
                  </div>
                )}

                <p className="mt-3 truncate border-t border-border pt-2.5 font-mono text-[11px] text-muted-foreground">
                  Txn: {item.transactionId}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {/* Large Desktop Table (xl+) */}
      {!loading && appointments.length > 0 && (
        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-xs xl:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5">Fee &amp; Payment</th>
                  <th className="px-5 py-3.5">Status &amp; Updates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {appointments.map((item) => {
                  const aptId = item.id || item._id;
                  return (
                    <tr
                      key={aptId}
                      className="transition-colors hover:bg-surface-muted/30"
                    >
                      <td className="px-5 py-4 align-top">
                        <p className="font-semibold text-foreground">
                          {item.doctorName}
                        </p>
                        <p className="text-xs font-medium text-secondary">
                          {item.specialization}
                        </p>
                        {item.chamberAddress && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.chamberAddress}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 align-top">
                        <p className="font-semibold text-foreground">
                          {item.appointmentDate}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.timeSlot}
                        </p>
                        {item.rescheduledFrom?.date && (
                          <p className="mt-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            Moved from {item.rescheduledFrom.date} (
                            {item.rescheduledFrom.timeSlot})
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 align-top">
                        <p className="font-semibold text-foreground">
                          ৳{item.fee}
                        </p>
                        <p className="text-xs font-semibold text-secondary">
                          {item.paymentStatus}
                        </p>
                        <p className="mt-1 max-w-[180px] truncate font-mono text-[11px] text-muted-foreground">
                          {item.transactionId}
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
                        {item.statusReason && (
                          <p className="mt-1.5 max-w-xs text-xs text-muted-foreground">
                            Note: {item.statusReason}
                          </p>
                        )}
                        {item.suggestedDate && (
                          <p className="mt-0.5 text-xs font-medium text-primary">
                            Suggested Date: {item.suggestedDate}
                          </p>
                        )}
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
            onClick={() => updateQueryParams(statusFilter, page - 1)}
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
            onClick={() => updateQueryParams(statusFilter, page + 1)}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-foreground disabled:opacity-50 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
