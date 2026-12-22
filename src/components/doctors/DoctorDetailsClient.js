"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaCheckCircle, FaStar } from "react-icons/fa";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiAward,
  FiCalendar,
  FiClock,
  FiCreditCard,
  FiMapPin,
  FiRefreshCw,
} from "react-icons/fi";
import { fetchDoctorById } from "@/lib/api";

// Displays full doctor profile and interactive slot booking preview
export default function DoctorDetailsClient({ doctorId }) {
  const router = useRouter();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState("2026-12-23");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState("");

  const loadDoctor = async () => {
    setLoading(true);
    setError("");
    try {
      const found = await fetchDoctorById(doctorId);
      setDoctor(found);
    } catch {
      setError("Failed to load doctor profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctor();
  }, [doctorId]);

  const handleBookClick = (e) => {
    e.preventDefault();
    setFormError("");

    if (!selectedDate) {
      setFormError("Please choose an appointment date.");
      return;
    }
    if (!selectedSlot) {
      setFormError("Please select an available time slot.");
      return;
    }
    if (reason.trim().length > 0 && reason.trim().length < 5) {
      setFormError("Please provide at least 5 characters for your symptoms.");
      return;
    }

    // Redirect unauthenticated users to login with return path
    const redirectUrl = `/doctors/${doctorId}`;
    router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        <div className="h-72 animate-pulse rounded-2xl border border-border bg-surface-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center">
        <FiAlertCircle className="h-10 w-10 text-red-500" />
        <p className="mt-3 text-base font-semibold text-foreground">{error}</p>
        <button
          type="button"
          onClick={loadDoctor}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
        >
          <FiRefreshCw className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center">
        <h2 className="text-xl font-bold text-foreground">Doctor Not Found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The specialist profile you requested could not be found.
        </p>
        <Link
          href="/doctors"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          <FiArrowLeft className="h-4 w-4" />
          <span>Back to Doctors</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <FiArrowLeft className="h-4 w-4" />
        <span>Back to All Doctors</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left column: Doctor profile info */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-2xl font-bold text-primary">
                {doctor.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
                    {doctor.name}
                  </h1>
                  <FaCheckCircle
                    className="h-5 w-5 text-secondary"
                    title="Verified Doctor"
                  />
                </div>
                <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                  {doctor.qualification}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-secondary-soft px-3.5 py-1 text-xs font-semibold text-secondary">
                    {doctor.specialization}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-foreground">
                    <FaStar className="h-3.5 w-3.5 text-amber-500" />
                    {doctor.rating} ({doctor.totalReviews} reviews)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    <FiAward className="h-3.5 w-3.5 text-primary" />
                    {doctor.experienceYears} Years Experience
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <FiMapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">
                    Chamber Address
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {doctor.chamberAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary-soft text-secondary">
                  <FiCalendar className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">
                    Available Days
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {doctor.availableDays.join(", ")}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-border pt-6">
              <h2 className="text-base font-bold text-foreground">
                About the Specialist
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {doctor.bio}
              </p>
            </div>
          </div>
        </div>

        {/* Right column: Date & slot booking form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleBookClick}
            className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                  Book Appointment
                </p>
                <h2 className="mt-0.5 text-xl font-bold text-foreground">
                  Select Date & Slot
                </h2>
              </div>
              <div className="text-right">
                <span className="block text-xs text-muted-foreground">Fee</span>
                <span className="text-xl font-extrabold text-primary">
                  ৳{doctor.consultationFee}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {/* Appointment date */}
              <div>
                <label
                  htmlFor="appointment-date"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Preferred Date
                </label>
                <input
                  id="appointment-date"
                  type="date"
                  value={selectedDate}
                  min="2026-12-22"
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Time slots with double-booking prevention preview */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <FiClock className="h-4 w-4 text-primary" />
                    Available Time Slots
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Booked slots are locked
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {doctor.timeSlots.map((slot) => {
                    const isBooked = doctor.bookedSlots.includes(slot);
                    const isSelected = selectedSlot === slot;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setFormError("");
                        }}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          isBooked
                            ? "cursor-not-allowed border-border bg-surface-muted text-muted-foreground line-through opacity-60"
                            : isSelected
                            ? "border-primary bg-primary text-primary-foreground cursor-pointer"
                            : "border-border bg-background text-foreground hover:border-primary cursor-pointer"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional symptoms/reason */}
              <div>
                <label
                  htmlFor="reason"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Reason / Symptoms (Optional)
                </label>
                <textarea
                  id="reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe your symptoms or consultation reason..."
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {formError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer"
              >
                <FiCreditCard className="h-4 w-4" />
                <span>Book & Pay (৳{doctor.consultationFee})</span>
              </button>

              <p className="text-center text-xs text-muted-foreground">
                Login is required to confirm your slot and proceed to Stripe
                payment.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
