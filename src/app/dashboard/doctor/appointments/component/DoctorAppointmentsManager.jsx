"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiEdit3,
  FiRefreshCw,
  FiUser,
  FiX,
} from "react-icons/fi";
import {
  fetchDoctorAppointments,
  performDoctorAppointmentAction,
} from "@/service/appointmentService";
import { fetchMyDoctorProfile } from "@/service/doctorService";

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

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Doctor Appointments workspace: view own bookings, approve/complete, reschedule date or cancel with reason
export default function DoctorAppointmentsManager() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawStatus = searchParams.get("status");
  const statusFilter = VALID_STATUS_VALUES.has(rawStatus) ? rawStatus : "all";
  const apiStatus = statusFilter === "all" ? "" : statusFilter;

  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busyId, setBusyId] = useState("");

  // Modal state for "reschedule" (change date) or "cancel" with reason
  const [modalAppointment, setModalAppointment] = useState(null);
  const [modalMode, setModalMode] = useState("reschedule");
  const [newDate, setNewDate] = useState("");
  const [newTimeSlot, setNewTimeSlot] = useState("");
  const [suggestedDate, setSuggestedDate] = useState("");
  const [reason, setReason] = useState("");
  const [modalError, setModalError] = useState("");
  const [isModalSubmitting, setIsModalSubmitting] = useState(false);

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
      const data = await fetchDoctorAppointments({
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

  // Fetch doctor appointments + doctor schedule options
  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const [aptData, profileData] = await Promise.all([
          fetchDoctorAppointments({
            status: apiStatus,
            page,
            limit: 10,
          }),
          fetchMyDoctorProfile().catch(() => null),
        ]);
        if (!active) return;

        setAppointments(aptData?.appointments || []);
        setPagination(
          aptData?.pagination || {
            total: 0,
            page,
            totalPages: 1,
          }
        );
        if (profileData?.doctor) {
          setDoctorProfile(profileData.doctor);
        }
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

  // Lock background scroll & handle Escape while modal is open
  useEffect(() => {
    if (!modalAppointment) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isModalSubmitting) {
        setModalAppointment(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalAppointment, isModalSubmitting]);

  const handleQuickAction = async (appointmentId, action) => {
    setBusyId(appointmentId);
    setError("");
    setFeedback("");

    try {
      const data = await performDoctorAppointmentAction(appointmentId, {
        action,
      });
      setFeedback(data?.message || "Appointment updated.");
      await loadAppointments();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not update appointment. Please try again."
      );
    } finally {
      setBusyId("");
    }
  };

  const openManageModal = (appointment) => {
    setModalAppointment(appointment);
    setModalMode("reschedule");
    setNewDate(appointment.appointmentDate || getTodayDateString());
    setNewTimeSlot(
      doctorProfile?.timeSlots?.[0] || appointment.timeSlot || ""
    );
    setSuggestedDate("");
    setReason("");
    setModalError("");
  };

  const closeManageModal = () => {
    if (isModalSubmitting) return;
    setModalAppointment(null);
    setModalError("");
  };

  const handleModalSubmit = async (event) => {
    event.preventDefault();
    if (!modalAppointment) return;

    setModalError("");
    const trimmedReason = reason.trim();

    if (trimmedReason.length < 5) {
      setModalError("Please provide a reason (at least 5 characters).");
      return;
    }

    if (modalMode === "reschedule") {
      if (!newDate) {
        setModalError("Please select a new appointment date.");
        return;
      }
      if (!newTimeSlot) {
        setModalError("Please select a new time slot.");
        return;
      }
    }

    const appId = modalAppointment.id || modalAppointment._id;
    setIsModalSubmitting(true);
    setError("");
    setFeedback("");

    try {
      const payload =
        modalMode === "reschedule"
          ? {
              action: "reschedule",
              newDate,
              newTimeSlot,
              reason: trimmedReason,
            }
          : {
              action: "cancel",
              reason: trimmedReason,
              ...(suggestedDate ? { suggestedDate } : {}),
            };

      const data = await performDoctorAppointmentAction(appId, payload);
      setModalAppointment(null);
      setFeedback(data?.message || "Appointment updated.");
      await loadAppointments();
    } catch (err) {
      const firstValidationError = err?.response?.data?.errors?.[0]?.message;
      setModalError(
        firstValidationError ||
          err?.response?.data?.message ||
          "Could not update appointment. Please try again."
      );
    } finally {
      setIsModalSubmitting(false);
    }
  };

  const availableSlots = doctorProfile?.timeSlots || [];

  return (
    <>
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Header & Filter Bar */}
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
                Patient Appointments
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Approve consultations, mark visits complete, or reschedule to another day with a reason.
              </p>
            </div>

            <button
              type="button"
              onClick={loadAppointments}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer sm:w-auto"
            >
              <FiRefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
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

        {/* Feedback & Error Banners */}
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
              No {apiStatus ? apiStatus.toLowerCase() : ""} appointments yet
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Patient bookings paid via Stripe will show up here.
            </p>
          </div>
        )}

        {/* Responsive Cards (< xl) */}
        {!loading && appointments.length > 0 && (
          <div className="grid grid-cols-1 gap-4 xl:hidden">
            {appointments.map((item) => {
              const aptId = item.id || item._id;
              const isBusy = busyId === aptId;
              const isEditable = !["Completed", "Cancelled"].includes(
                item.status
              );

              return (
                <article
                  key={aptId}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">
                        {item.patientName?.trim()?.charAt(0)?.toUpperCase() || (
                          <FiUser className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <h2 className="text-sm font-bold text-foreground sm:text-base">
                          {item.patientName}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          {item.patientEmail}
                        </p>
                      </div>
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
                      <p className="text-muted-foreground">Fee</p>
                      <p className="mt-0.5 font-semibold text-secondary">
                        ৳{item.fee} ({item.paymentStatus})
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      Symptoms:
                    </span>{" "}
                    {item.symptoms}
                  </p>

                  {(item.statusReason || item.rescheduledFrom?.date) && (
                    <div className="mt-2.5 space-y-1 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                      {item.rescheduledFrom?.date && (
                        <p className="font-semibold">
                          Rescheduled from {item.rescheduledFrom.date} (
                          {item.rescheduledFrom.timeSlot})
                        </p>
                      )}
                      {item.statusReason && <p>Reason: {item.statusReason}</p>}
                      {item.suggestedDate && (
                        <p>Suggested Date: {item.suggestedDate}</p>
                      )}
                    </div>
                  )}

                  {isEditable && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                      {item.status === "Paid" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickAction(aptId, "approve")}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                        >
                          <FiCheck className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </button>
                      )}

                      {["Approved", "Paid"].includes(item.status) && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickAction(aptId, "complete")}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-secondary px-3.5 py-2 text-xs font-semibold text-secondary-foreground hover:bg-secondary-hover disabled:opacity-60 cursor-pointer"
                        >
                          <FiCheckCircle className="h-3.5 w-3.5" />
                          <span>Complete</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openManageModal(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
                      >
                        <FiEdit3 className="h-3.5 w-3.5" />
                        <span>Change Date / Cancel</span>
                      </button>
                    </div>
                  )}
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
                    <th className="px-5 py-3.5">Patient</th>
                    <th className="px-5 py-3.5">Date &amp; Time</th>
                    <th className="px-5 py-3.5">Symptoms &amp; Fee</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {appointments.map((item) => {
                    const aptId = item.id || item._id;
                    const isBusy = busyId === aptId;
                    const isEditable = !["Completed", "Cancelled"].includes(
                      item.status
                    );

                    return (
                      <tr
                        key={aptId}
                        className="transition-colors hover:bg-surface-muted/30"
                      >
                        <td className="px-5 py-4 align-top">
                          <p className="font-semibold text-foreground">
                            {item.patientName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.patientEmail}
                          </p>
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
                          <p className="max-w-xs text-xs text-foreground">
                            {item.symptoms}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-secondary">
                            ৳{item.fee} ({item.paymentStatus})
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
                            <p className="mt-1 max-w-[200px] text-[11px] text-muted-foreground">
                              {item.statusReason}
                            </p>
                          )}
                          {item.suggestedDate && (
                            <p className="mt-0.5 text-[11px] font-medium text-primary">
                              Suggested: {item.suggestedDate}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 align-top text-right">
                          {isEditable ? (
                            <div className="inline-flex flex-wrap items-center justify-end gap-2">
                              {item.status === "Paid" && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleQuickAction(aptId, "approve")
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                                >
                                  <FiCheck className="h-3.5 w-3.5" />
                                  <span>Approve</span>
                                </button>
                              )}

                              {["Approved", "Paid"].includes(item.status) && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleQuickAction(aptId, "complete")
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary-hover disabled:opacity-60 cursor-pointer"
                                >
                                  <FiCheckCircle className="h-3.5 w-3.5" />
                                  <span>Complete</span>
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => openManageModal(item)}
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
                              >
                                <FiEdit3 className="h-3.5 w-3.5" />
                                <span>Change Date / Cancel</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              No actions
                            </span>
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

      {/* Reschedule (Change Date) or Cancel Modal */}
      {modalAppointment && (
        <div
          onClick={closeManageModal}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <form
            onSubmit={handleModalSubmit}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="doctor-apt-modal-title"
            className="modal-sheet-enter w-full max-w-lg rounded-t-3xl border border-border bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="doctor-apt-modal-title"
                  className="text-base font-bold text-foreground sm:text-lg"
                >
                  Change Date or Cancel Appointment
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {modalAppointment.patientName} • Current:{" "}
                  {modalAppointment.appointmentDate} at{" "}
                  {modalAppointment.timeSlot}
                </p>
              </div>

              <button
                type="button"
                onClick={closeManageModal}
                disabled={isModalSubmitting}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground cursor-pointer"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-background p-1">
              <button
                type="button"
                onClick={() => {
                  setModalMode("reschedule");
                  setModalError("");
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  modalMode === "reschedule"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Change Date (Reschedule)
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalMode("cancel");
                  setModalError("");
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  modalMode === "cancel"
                    ? "bg-red-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Cancel Appointment
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {modalMode === "reschedule" ? (
                <>
                  <div>
                    <label
                      htmlFor="reschedule-date"
                      className="mb-1.5 block text-xs font-semibold text-foreground sm:text-sm"
                    >
                      New Appointment Date
                    </label>
                    <input
                      id="reschedule-date"
                      type="date"
                      min={getTodayDateString()}
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                    />
                    {doctorProfile?.availableDays?.length > 0 && (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Your available days:{" "}
                        {doctorProfile.availableDays.join(", ")}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-foreground sm:text-sm">
                      New Time Slot
                    </label>
                    {availableSlots.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {availableSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setNewTimeSlot(slot)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              newTimeSlot === slot
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-foreground hover:border-primary"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={newTimeSlot}
                        onChange={(e) => setNewTimeSlot(e.target.value)}
                        placeholder="e.g. 10:30 AM"
                        className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                      />
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <label
                    htmlFor="suggested-date"
                    className="mb-1.5 block text-xs font-semibold text-foreground sm:text-sm"
                  >
                    Suggested Alternative Date (Optional)
                  </label>
                  <input
                    id="suggested-date"
                    type="date"
                    min={getTodayDateString()}
                    value={suggestedDate}
                    onChange={(e) => setSuggestedDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="doctor-action-reason"
                  className="mb-1.5 block text-xs font-semibold text-foreground sm:text-sm"
                >
                  Reason (Visible to Patient)
                </label>
                <textarea
                  id="doctor-action-reason"
                  rows={3}
                  maxLength={300}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={
                    modalMode === "reschedule"
                      ? "e.g. Attending an emergency surgery on the original date; shifted to next available day."
                      : "e.g. Clinic closed on this day due to unavoidable schedule conflict."
                  }
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {modalError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-500">
                  {modalError}
                </p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <button
                type="button"
                onClick={closeManageModal}
                disabled={isModalSubmitting}
                className="rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:border-primary disabled:opacity-50 cursor-pointer sm:text-sm"
              >
                Close
              </button>

              <button
                type="submit"
                disabled={isModalSubmitting}
                className={`rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer sm:text-sm ${
                  modalMode === "reschedule"
                    ? "bg-primary hover:bg-primary-hover"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isModalSubmitting
                  ? "Saving..."
                  : modalMode === "reschedule"
                    ? "Confirm Date Change"
                    : "Confirm Cancel"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
