"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiClock,
  FiCreditCard,
  FiMapPin,
  FiRefreshCw,
  FiStar,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { fetchPublicDoctorById } from "@/service/doctorService";
import { createCheckoutSession } from "@/service/paymentService";

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Public Doctor Details & Stripe Slot Booking (saves to DB only after Stripe payment succeeds)
export default function DoctorDetailsView({ doctorId }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const isPaymentCancelled = searchParams.get("payment") === "cancelled";

  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [isRedirectingToStripe, setIsRedirectingToStripe] = useState(false);

  const [imgError, setImgError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [slotLoading, setSlotLoading] = useState(false);
  const [error, setError] = useState("");
  const hasLoadedDoctorRef = useRef(false);

  const loadDoctorDetails = useCallback(
    async (targetDate, isInitial = false) => {
      if (isInitial) {
        setLoading(true);
      } else {
        setSlotLoading(true);
      }
      setError("");

      try {
        const data = await fetchPublicDoctorById(doctorId, targetDate);
        hasLoadedDoctorRef.current = true;
        setDoctor(data?.doctor || null);
        setAvailability(data?.availability || null);
        setSelectedSlot("");
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            "Could not load doctor details. Please try again."
        );
      } finally {
        setLoading(false);
        setSlotLoading(false);
      }
    },
    [doctorId]
  );

  useEffect(() => {
    let active = true;

    async function fetchDetails() {
      if (hasLoadedDoctorRef.current) {
        setSlotLoading(true);
      } else {
        setLoading(true);
      }
      setError("");

      try {
        const data = await fetchPublicDoctorById(doctorId, selectedDate);
        if (!active) return;
        hasLoadedDoctorRef.current = true;
        setDoctor(data?.doctor || null);
        setAvailability(data?.availability || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Could not load doctor details. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
          setSlotLoading(false);
        }
      }
    }

    fetchDetails();

    return () => {
      active = false;
    };
  }, [doctorId, selectedDate]);

  const handleDateChange = (nextDate) => {
    setSelectedDate(nextDate);
    setSelectedSlot("");
    setBookingError("");
  };

  const handleBookAndPay = async (event) => {
    event.preventDefault();
    setBookingError("");

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`);
      return;
    }

    if (user.role !== "patient") {
      setBookingError("Only patient accounts can book appointments.");
      return;
    }

    if (!selectedDate) {
      setBookingError("Please choose an appointment date.");
      return;
    }

    if (!selectedSlot) {
      setBookingError("Please select an available time slot.");
      return;
    }

    const trimmedSymptoms = symptoms.trim();
    if (trimmedSymptoms.length < 5) {
      setBookingError(
        "Please describe your symptoms or reason (at least 5 characters)."
      );
      return;
    }

    setIsRedirectingToStripe(true);
    try {
      const data = await createCheckoutSession({
        doctorId,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        symptoms: trimmedSymptoms,
      });

      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      setBookingError("Could not open Stripe checkout. Please try again.");
      setIsRedirectingToStripe(false);
    } catch (err) {
      const firstValidationError = err?.response?.data?.errors?.[0]?.message;
      setBookingError(
        firstValidationError ||
          err?.response?.data?.message ||
          "Could not start payment. Please try again."
      );
      setIsRedirectingToStripe(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-36 animate-pulse rounded-lg bg-surface-muted" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-surface p-8 text-center shadow-xs">
        <FiAlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-bold text-foreground">
          {error || "Doctor not found"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          This specialist profile may be unavailable or removed.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:border-primary"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span>Back to Doctors</span>
          </Link>
          <button
            type="button"
            onClick={() => loadDoctorDetails(selectedDate, true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const initial = doctor.name?.trim()?.charAt(0)?.toUpperCase() || "D";
  const hasValidImage = Boolean(doctor.image) && !imgError;
  const slots = availability?.slots || [];

  return (
    <div className="space-y-6">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <FiArrowLeft className="h-4 w-4" />
        <span>Back to All Doctors</span>
      </Link>

      {isPaymentCancelled && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-700 dark:text-amber-300 sm:text-sm">
          <FiAlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Payment was cancelled. No appointment was booked or saved.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Doctor Profile Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-muted sm:h-32 sm:w-32">
                {hasValidImage ? (
                  <Image
                    src={doctor.image}
                    alt={doctor.name}
                    fill
                    unoptimized
                    onError={() => setImgError(true)}
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-soft to-secondary-soft text-3xl font-extrabold text-primary">
                    {initial}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                    {doctor.specialization}
                  </span>
                  {doctor.rating > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      <FiStar className="h-3.5 w-3.5 fill-current" />
                      {doctor.rating} ({doctor.totalReviews} reviews)
                    </span>
                  )}
                </div>

                <h1 className="mt-2.5 text-2xl font-extrabold text-foreground sm:text-3xl">
                  {doctor.name}
                </h1>
                <p className="mt-1 text-sm font-medium text-secondary">
                  {doctor.qualification}
                </p>
              </div>
            </div>

            {/* Key Stats Grid */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-border bg-background p-4">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <FiBriefcase className="h-3.5 w-3.5 text-primary" />
                  <span>Experience</span>
                </p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  {doctor.experienceYears} Years
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-background p-4">
                <p className="text-xs text-muted-foreground">Consultation Fee</p>
                <p className="mt-1 text-lg font-bold text-primary">
                  ৳{doctor.consultationFee}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-background p-4">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <FiAward className="h-3.5 w-3.5 text-secondary" />
                  <span>BMDC License</span>
                </p>
                <p className="mt-1 truncate text-sm font-bold text-foreground">
                  {doctor.licenseNumber}
                </p>
              </div>
            </div>

            {/* About & Chamber */}
            <div className="mt-6 space-y-4 border-t border-border pt-6">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                  About Doctor
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {doctor.bio}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                  Chamber Location
                </h2>
                <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                  <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{doctor.chamberAddress}</span>
                </p>
              </div>

              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                  Weekly Schedule Days
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {doctor.availableDays?.map((day) => (
                    <span
                      key={day}
                      className="rounded-xl border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Date & Available Slot Selector + Stripe Checkout Trigger */}
        <aside className="lg:col-span-5">
          <form
            onSubmit={handleBookAndPay}
            className="space-y-5 rounded-3xl border border-border bg-surface p-6 shadow-xs lg:sticky lg:top-24"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary">
                <FiCalendar className="h-3.5 w-3.5" />
                <span>Book Consultation</span>
              </span>
              <h2 className="mt-2.5 text-xl font-bold text-foreground">
                Choose Date &amp; Time Slot
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Complete secure Stripe payment to confirm your slot with{" "}
                {doctor.name}.
              </p>
            </div>

            {/* Date Picker */}
            <div>
              <label
                htmlFor="booking-date"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Appointment Date
              </label>
              <input
                id="booking-date"
                type="date"
                min={getTodayDateString()}
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            {/* Available Time Slots */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <FiClock className="h-4 w-4 text-primary" />
                  <span>Available Slots</span>
                </span>
                {availability?.weekday && (
                  <span className="text-xs font-medium text-muted-foreground">
                    {availability.weekday}
                  </span>
                )}
              </div>

              {!selectedDate ? (
                <div className="rounded-xl border border-border bg-background p-3.5 text-xs text-muted-foreground">
                  Please choose an appointment date above to view available time
                  slots.
                </div>
              ) : slotLoading ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-10 animate-pulse rounded-xl bg-surface-muted"
                    />
                  ))}
                </div>
              ) : availability?.isDateBlocked ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  Doctor is on leave on {selectedDate}. Please pick another date.
                </div>
              ) : !availability?.isDayAvailable ? (
                <div className="rounded-xl border border-border bg-background p-3.5 text-xs text-muted-foreground">
                  Doctor does not consult on{" "}
                  <span className="font-semibold text-foreground">
                    {availability?.weekday}
                  </span>
                  . Available days:{" "}
                  <span className="font-semibold text-foreground">
                    {doctor.availableDays?.join(", ")}
                  </span>
                  .
                </div>
              ) : slots.length === 0 ? (
                <div className="rounded-xl border border-border bg-background p-3.5 text-xs text-muted-foreground">
                  No time slots configured for this day.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {slots.map((slot) => {
                    const isSelected = selectedSlot === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={slot.isBooked}
                        onClick={() => {
                          setSelectedSlot(slot.time);
                          setBookingError("");
                        }}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          slot.isBooked
                            ? "cursor-not-allowed border-border bg-surface-muted text-muted-foreground line-through opacity-60"
                            : isSelected
                              ? "border-primary bg-primary text-primary-foreground cursor-pointer"
                              : "border-border bg-background text-foreground hover:border-primary cursor-pointer"
                        }`}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Symptoms / Reason */}
            <div>
              <label
                htmlFor="booking-symptoms"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Reason / Symptoms
              </label>
              <textarea
                id="booking-symptoms"
                rows={3}
                maxLength={500}
                value={symptoms}
                onChange={(e) => {
                  setSymptoms(e.target.value);
                  setBookingError("");
                }}
                placeholder="Briefly describe your symptoms or reason for visit..."
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>

            {bookingError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500">
                {bookingError}
              </p>
            )}

            <button
              type="submit"
              disabled={!selectedSlot || isRedirectingToStripe}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <FiCreditCard className="h-4 w-4" />
              <span>
                {isRedirectingToStripe
                  ? "Redirecting to Stripe..."
                  : !user
                    ? "Login to Book & Pay"
                    : selectedSlot
                      ? `Book & Pay Now (${selectedSlot}) • ৳${doctor.consultationFee}`
                      : "Select a Time Slot to Continue"}
              </span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
