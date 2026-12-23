"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FiAlertCircle,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiMoon,
  FiPlus,
  FiRefreshCw,
  FiSave,
  FiSun,
  FiX,
} from "react-icons/fi";
import {
  fetchMyDoctorProfile,
  updateMyDoctorSchedule,
} from "@/service/doctorService";

const WEEK_DAYS = [
  { short: "Sat", label: "Saturday" },
  { short: "Sun", label: "Sunday" },
  { short: "Mon", label: "Monday" },
  { short: "Tue", label: "Tuesday" },
  { short: "Wed", label: "Wednesday" },
  { short: "Thu", label: "Thursday" },
  { short: "Fri", label: "Friday" },
];

const WEEK_DAY_KEYS = WEEK_DAYS.map((d) => d.short);

const MORNING_SLOTS = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
];

const EVENING_SLOTS = [
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
];

const PRESET_SLOT_SET = new Set([...MORNING_SLOTS, ...EVENING_SLOTS]);

// Zod schema matching backend PUT /api/v1/doctors/me rules
const scheduleDetailsSchema = z.object({
  consultationFee: z
    .string()
    .trim()
    .min(1, "Consultation fee is required.")
    .refine((val) => !Number.isNaN(Number(val)), "Enter a valid amount.")
    .refine(
      (val) => Number(val) >= 100 && Number(val) <= 50000,
      "Fee must be between ৳100 and ৳50,000."
    ),
  chamberAddress: z
    .string()
    .trim()
    .min(6, "Chamber address must be at least 6 characters.")
    .max(200, "Chamber address is too long."),
  bio: z
    .string()
    .trim()
    .min(20, "Bio must be at least 20 characters.")
    .max(500, "Bio cannot exceed 500 characters."),
});

// Convert 24-hour HTML time input ("14:30") to 12-hour format ("02:30 PM")
function format24To12Hour(time24) {
  const match = String(time24 || "").match(/^(\d{2}):(\d{2})$/);
  if (!match) return "";
  const hourNum = Number(match[1]);
  const minutes = match[2];
  const period = hourNum >= 12 ? "PM" : "AM";
  const hour12 = hourNum % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${minutes} ${period}`;
}

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function inputClass(hasError, withLeftPad = false) {
  return `w-full rounded-xl border bg-background py-2.5 pr-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none ${
    withLeftPad ? "pl-10" : "pl-3.5"
  } ${
    hasError
      ? "border-red-500 focus:border-red-500"
      : "border-border focus:border-primary"
  }`;
}

// Polished Doctor Schedule & Profile Editor connected to /api/v1/doctors/me
export default function DoctorScheduleManager() {
  const [doctor, setDoctor] = useState(null);
  const [availableDays, setAvailableDays] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [isAvailable, setIsAvailable] = useState(false);
  const [hasTouchedAvailability, setHasTouchedAvailability] = useState(false);

  const [customTime, setCustomTime] = useState("");
  const [newBlockedDate, setNewBlockedDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(scheduleDetailsSchema),
    defaultValues: {
      consultationFee: "",
      chamberAddress: "",
      bio: "",
    },
  });

  const watchedDetails = useWatch({ control });
  const bioLength = watchedDetails?.bio?.length || 0;

  const applyDoctorState = useCallback(
    (doc) => {
      if (!doc) return;
      setDoctor(doc);
      setAvailableDays(doc.availableDays || []);
      setTimeSlots(doc.timeSlots || []);
      setBlockedDates(doc.blockedDates || []);
      setIsAvailable(Boolean(doc.isAvailable));
      setHasTouchedAvailability(false);
      reset({
        consultationFee: String(doc.consultationFee ?? ""),
        chamberAddress: doc.chamberAddress || "",
        bio: doc.bio || "",
      });
    },
    [reset]
  );

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await fetchMyDoctorProfile();
      applyDoctorState(data?.doctor);
    } catch (err) {
      setLoadError(
        err?.response?.data?.message ||
          "Failed to load your doctor schedule. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [applyDoctorState]);

  useEffect(() => {
    let active = true;

    async function fetchInitialProfile() {
      setLoading(true);
      setLoadError("");

      try {
        const data = await fetchMyDoctorProfile();
        if (!active) return;
        applyDoctorState(data?.doctor);
      } catch (err) {
        if (!active) return;
        setLoadError(
          err?.response?.data?.message ||
            "Failed to load your doctor schedule. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialProfile();

    return () => {
      active = false;
    };
  }, [applyDoctorState]);

  const maybeAutoEnableAvailability = (nextDays, nextSlots) => {
    const hadSavedSchedule =
      (doctor?.availableDays?.length || 0) > 0 &&
      (doctor?.timeSlots?.length || 0) > 0;
    if (
      !hasTouchedAvailability &&
      !hadSavedSchedule &&
      nextDays.length > 0 &&
      nextSlots.length > 0
    ) {
      setIsAvailable(true);
    }
  };

  const toggleDay = (day) => {
    setSaveSuccess("");
    const exists = availableDays.includes(day);
    const unordered = exists
      ? availableDays.filter((d) => d !== day)
      : [...availableDays, day];
    const nextDays = WEEK_DAY_KEYS.filter((d) => unordered.includes(d));
    setAvailableDays(nextDays);
    maybeAutoEnableAvailability(nextDays, timeSlots);
  };

  const selectAllWeekdays = () => {
    setSaveSuccess("");
    const nextDays = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
    setAvailableDays(nextDays);
    maybeAutoEnableAvailability(nextDays, timeSlots);
  };

  const toggleSlot = (slot) => {
    setSaveSuccess("");
    const nextSlots = timeSlots.includes(slot)
      ? timeSlots.filter((s) => s !== slot)
      : [...timeSlots, slot];
    setTimeSlots(nextSlots);
    maybeAutoEnableAvailability(availableDays, nextSlots);
  };

  const handleAddCustomTime = () => {
    const formatted = format24To12Hour(customTime);
    if (!formatted) return;

    setSaveSuccess("");
    const nextSlots = timeSlots.includes(formatted)
      ? timeSlots
      : [...timeSlots, formatted];
    setTimeSlots(nextSlots);
    maybeAutoEnableAvailability(availableDays, nextSlots);
    setCustomTime("");
  };

  const handleAddBlockedDate = () => {
    if (!newBlockedDate) return;

    setSaveSuccess("");
    setBlockedDates((prev) =>
      prev.includes(newBlockedDate)
        ? prev
        : [...prev, newBlockedDate].sort()
    );
    setNewBlockedDate("");
  };

  const removeBlockedDate = (date) => {
    setSaveSuccess("");
    setBlockedDates((prev) => prev.filter((d) => d !== date));
  };

  const hasValidSchedule = availableDays.length > 0 && timeSlots.length > 0;
  const customAddedSlots = timeSlots.filter((s) => !PRESET_SLOT_SET.has(s));

  const onSubmit = async (values) => {
    setSaveError("");
    setSaveSuccess("");

    try {
      const data = await updateMyDoctorSchedule({
        availableDays,
        timeSlots,
        blockedDates,
        consultationFee: Number(values.consultationFee),
        chamberAddress: values.chamberAddress,
        bio: values.bio,
        ...(hasValidSchedule ? { isAvailable } : { isAvailable: false }),
      });

      applyDoctorState(data?.doctor);
      setSaveSuccess(
        data?.message || "Your schedule and profile have been updated!"
      );
    } catch (err) {
      const firstValidationError = err?.response?.data?.errors?.[0]?.message;
      setSaveError(
        firstValidationError ||
          err?.response?.data?.message ||
          "Could not update schedule. Please try again."
      );
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-32 animate-pulse rounded-3xl border border-border bg-surface-muted" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-8" />
          <div className="h-72 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-red-500/30 bg-surface p-8 text-center shadow-xs">
        <FiAlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <p className="mt-3 text-sm font-medium text-foreground">{loadError}</p>
        <button
          type="button"
          onClick={loadProfile}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
        >
          <FiRefreshCw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const doctorInitial = doctor?.name?.trim()?.charAt(0)?.toUpperCase() || "D";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mx-auto max-w-6xl space-y-6"
    >
      {/* Hero Banner */}
      <div className="rounded-3xl border border-border bg-gradient-to-r from-primary-soft/55 via-surface to-secondary-soft/45 p-5 shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {doctor?.image ? (
              <Image
                src={doctor.image}
                alt={doctor.name || "Doctor"}
                width={56}
                height={56}
                unoptimized
                className="h-14 w-14 shrink-0 rounded-2xl border border-border object-cover shadow-2xs"
              />
            ) : (
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground shadow-2xs">
                {doctorInitial}
              </span>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
                  My Appointment Schedule
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
                    doctor?.isAvailable
                      ? "bg-secondary-soft text-secondary"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      doctor?.isAvailable ? "bg-secondary" : "bg-amber-500"
                    }`}
                  />
                  {doctor?.isAvailable ? "Accepting Bookings" : "Not Listed Yet"}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-muted-foreground sm:text-sm">
                {doctor?.name} • {doctor?.specialization} ({doctor?.qualification})
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer sm:w-auto"
          >
            <FiSave className="h-4 w-4" />
            <span>{isSubmitting ? "Saving..." : "Save Schedule"}</span>
          </button>
        </div>
      </div>

      {/* Status Alerts */}
      {saveSuccess && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-secondary/30 bg-secondary-soft px-4 py-3 text-xs font-medium text-secondary sm:text-sm">
          <FiCheckCircle className="h-4 w-4 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500 sm:text-sm">
          <FiAlertCircle className="h-4 w-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {!hasValidSchedule && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-700 dark:text-amber-300 sm:text-sm">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Choose at least <strong>1 weekly day</strong> and{" "}
            <strong>1 time slot</strong> below, then click{" "}
            <strong>Save Schedule</strong> so patients can book appointments
            with you.
          </span>
        </div>
      )}

      {/* Main 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Schedule Builder Steps */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Weekly Days */}
          <section className="rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <FiCalendar className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Weekly Available Days
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Select the days you see patients each week
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllWeekdays}
                  className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
                >
                  Sat–Thu
                </button>
                {availableDays.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSaveSuccess("");
                      setAvailableDays([]);
                    }}
                    className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-red-500/50 hover:text-red-500 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
              {WEEK_DAYS.map((day) => {
                const selected = availableDays.includes(day.short);
                return (
                  <button
                    key={day.short}
                    type="button"
                    onClick={() => toggleDay(day.short)}
                    aria-pressed={selected}
                    className={`flex items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition-all cursor-pointer sm:flex-col sm:items-center sm:justify-center sm:py-3 sm:text-center ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-background text-foreground hover:border-primary/60"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">{day.short}</p>
                      <p
                        className={`text-[10px] ${
                          selected
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        }`}
                      >
                        {day.label.slice(0, 3)}
                      </p>
                    </div>
                    {selected && (
                      <FiCheck className="h-3.5 w-3.5 shrink-0 sm:mt-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Consultation Time Slots */}
          <section className="rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                  <FiClock className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Consultation Time Slots
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Pick morning/evening slots or add custom times
                  </p>
                </div>
              </div>

              {timeSlots.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSaveSuccess("");
                    setTimeSlots([]);
                  }}
                  className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-red-500/50 hover:text-red-500 cursor-pointer"
                >
                  Clear Slots ({timeSlots.length})
                </button>
              )}
            </div>

            <div className="mt-5 space-y-5">
              {/* Morning Slots */}
              <div>
                <p className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <FiSun className="h-3.5 w-3.5 text-amber-500" />
                  <span>Morning Session</span>
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {MORNING_SLOTS.map((slot) => {
                    const selected = timeSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        aria-pressed={selected}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? "border-secondary bg-secondary text-secondary-foreground shadow-2xs"
                            : "border-border bg-background text-foreground hover:border-secondary/60"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Evening Slots */}
              <div>
                <p className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <FiMoon className="h-3.5 w-3.5 text-primary" />
                  <span>Afternoon &amp; Evening Session</span>
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {EVENING_SLOTS.map((slot) => {
                    const selected = timeSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        aria-pressed={selected}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? "border-secondary bg-secondary text-secondary-foreground shadow-2xs"
                            : "border-border bg-background text-foreground hover:border-secondary/60"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Time Input */}
              <div className="rounded-2xl border border-border bg-background/70 p-3.5">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  Add Custom Time Slot
                </p>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="time"
                    value={customTime}
                    onChange={(event) => setCustomTime(event.target.value)}
                    aria-label="Custom consultation time"
                    className="rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomTime}
                    disabled={!customTime}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-soft px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50 cursor-pointer"
                  >
                    <FiPlus className="h-3.5 w-3.5" />
                    <span>Add Slot</span>
                  </button>
                </div>

                {customAddedSlots.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {customAddedSlots.map((slot) => (
                      <span
                        key={slot}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/30 bg-secondary-soft px-2.5 py-1 text-xs font-semibold text-secondary"
                      >
                        <span>{slot}</span>
                        <button
                          type="button"
                          onClick={() => toggleSlot(slot)}
                          aria-label={`Remove ${slot}`}
                          className="hover:text-red-500 cursor-pointer"
                        >
                          <FiX className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 3. Blocked Dates */}
          <section className="rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <h2 className="text-base font-bold text-foreground">
              Off / Blocked Dates{" "}
              <span className="text-xs font-normal text-muted-foreground">
                (Optional)
              </span>
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Patients will not be able to book on dates you mark as off.
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="date"
                min={getTodayDateString()}
                value={newBlockedDate}
                onChange={(event) => setNewBlockedDate(event.target.value)}
                aria-label="Select date to block"
                className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddBlockedDate}
                disabled={!newBlockedDate}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50 cursor-pointer"
              >
                <FiPlus className="h-3.5 w-3.5" />
                <span>Add Off Date</span>
              </button>
            </div>

            {blockedDates.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {blockedDates.map((date) => (
                  <span
                    key={date}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground"
                  >
                    <span>{date}</span>
                    <button
                      type="button"
                      onClick={() => removeBlockedDate(date)}
                      aria-label={`Remove ${date}`}
                      className="text-muted-foreground hover:text-red-500 cursor-pointer"
                    >
                      <FiX className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                No blocked dates added.
              </p>
            )}
          </section>

          {/* 4. Practice Info */}
          <section className="space-y-4 rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <h2 className="text-base font-bold text-foreground">
              Consultation Fee &amp; Chamber Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="schedule-fee"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Consultation Fee (BDT)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                    ৳
                  </span>
                  <input
                    id="schedule-fee"
                    type="number"
                    min="100"
                    max="50000"
                    {...register("consultationFee")}
                    className={inputClass(Boolean(errors.consultationFee), true)}
                  />
                </div>
                {errors.consultationFee && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.consultationFee.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="schedule-chamber"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Chamber Address
                </label>
                <div className="relative">
                  <FiMapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="schedule-chamber"
                    type="text"
                    {...register("chamberAddress")}
                    className={inputClass(Boolean(errors.chamberAddress), true)}
                  />
                </div>
                {errors.chamberAddress && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.chamberAddress.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="schedule-bio"
                  className="block text-sm font-semibold text-foreground"
                >
                  Short Bio
                </label>
                <span
                  className={`text-xs font-medium ${
                    bioLength > 500 ? "text-red-500" : "text-muted-foreground"
                  }`}
                >
                  {bioLength} / 500
                </span>
              </div>
              <textarea
                id="schedule-bio"
                rows={3}
                {...register("bio")}
                className={inputClass(Boolean(errors.bio))}
              />
              {errors.bio && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.bio.message}
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Right: Sticky Live Schedule Summary */}
        <aside className="lg:col-span-4">
          <div className="space-y-4 rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6 lg:sticky lg:top-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Schedule Summary
              </span>
              <h3 className="mt-1 text-lg font-extrabold text-foreground">
                Patient View Preview
              </h3>
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-background p-4 text-xs">
              <div>
                <p className="text-muted-foreground">Weekly Days</p>
                <p className="mt-1 font-semibold text-foreground">
                  {availableDays.length > 0
                    ? availableDays.join(", ")
                    : "No days selected yet"}
                </p>
              </div>

              <div className="border-t border-border pt-3">
                <p className="text-muted-foreground">
                  Time Slots ({timeSlots.length})
                </p>
                {timeSlots.length > 0 ? (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {timeSlots.slice(0, 6).map((slot) => (
                      <span
                        key={slot}
                        className="rounded-md bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary"
                      >
                        {slot}
                      </span>
                    ))}
                    {timeSlots.length > 6 && (
                      <span className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        +{timeSlots.length - 6} more
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-1 font-semibold text-foreground">
                    No slots selected yet
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-border pt-3">
                <div>
                  <p className="text-muted-foreground">Consultation Fee</p>
                  <p className="mt-0.5 text-sm font-bold text-primary">
                    ৳{watchedDetails?.consultationFee || doctor?.consultationFee || 0}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Off Dates</p>
                  <p className="mt-0.5 text-sm font-bold text-foreground">
                    {blockedDates.length}
                  </p>
                </div>
              </div>
            </div>

            {/* Visibility Switch */}
            {hasValidSchedule && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-3.5">
                <div>
                  <p className="text-xs font-bold text-foreground sm:text-sm">
                    Accepting Bookings
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Show profile to patients
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isAvailable}
                  aria-label="Toggle accepting patient appointments"
                  onClick={() => {
                    setSaveSuccess("");
                    setHasTouchedAvailability(true);
                    setIsAvailable((prev) => !prev);
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    isAvailable ? "bg-primary" : "bg-border"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      isAvailable ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              <FiSave className="h-4 w-4" />
              <span>{isSubmitting ? "Saving..." : "Save Schedule"}</span>
            </button>
          </div>
        </aside>
      </div>
    </form>
  );
}
