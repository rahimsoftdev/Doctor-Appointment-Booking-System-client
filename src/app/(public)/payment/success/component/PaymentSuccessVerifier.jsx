"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { verifyCheckoutSession } from "@/service/paymentService";

// Verifies paid Stripe session on backend and confirms appointment in MongoDB
export default function PaymentSuccessVerifier() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const { user, isAuthLoading } = useAuth();

  const [appointment, setAppointment] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const runVerification = useCallback(async () => {
    if (!sessionId) return;

    setLoading(true);
    setError("");

    try {
      const data = await verifyCheckoutSession(sessionId);
      setAppointment(data?.appointment || null);
      setPayment(data?.payment || null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not verify your payment. Please retry or contact support."
      );
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (isAuthLoading || !user || !sessionId) return;

    let active = true;

    async function verifyOnLoad() {
      try {
        const data = await verifyCheckoutSession(sessionId);
        if (!active) return;
        setAppointment(data?.appointment || null);
        setPayment(data?.payment || null);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Could not verify your payment. Please retry or contact support."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyOnLoad();

    return () => {
      active = false;
    };
  }, [isAuthLoading, user, sessionId]);

  if (isAuthLoading) {
    return (
      <div className="mx-auto flex min-h-[300px] max-w-xl flex-col items-center justify-center rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        <h1 className="mt-4 text-lg font-bold text-foreground">
          Checking Authentication...
        </h1>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <FiAlertCircle className="mx-auto h-10 w-10 text-amber-500" />
        <h1 className="mt-3 text-xl font-bold text-foreground">
          Please Login to Complete Verification
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to your patient account to confirm and save your booking.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(
            `/payment/success?session_id=${sessionId}`
          )}`}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          <span>Login Now</span>
          <FiArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-red-500/30 bg-surface p-8 text-center shadow-sm">
        <FiAlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-bold text-foreground">
          Missing Payment Session
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Missing Stripe session ID. Cannot verify payment.
        </p>
        <Link
          href="/doctors"
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary"
        >
          <span>Browse Doctors</span>
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[300px] max-w-xl flex-col items-center justify-center rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        <h1 className="mt-4 text-lg font-bold text-foreground">
          Verifying Your Payment...
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Confirming with Stripe and saving your appointment slot.
        </p>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-red-500/30 bg-surface p-8 text-center shadow-sm">
        <FiAlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-bold text-foreground">
          Payment Verification Failed
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {error || "Unable to confirm your appointment."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={runVerification}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry Verification</span>
          </button>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary"
          >
            <span>Browse Doctors</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-soft text-secondary">
          <FiCheckCircle className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-foreground">
          Payment Successful &amp; Booked!
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your appointment has been verified and saved in our system.
        </p>
      </div>

      <div className="mt-6 space-y-3 rounded-2xl border border-border bg-background p-4 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Doctor</span>
          <span className="font-semibold text-foreground">
            {appointment.doctorName}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Specialty</span>
          <span className="font-semibold text-primary">
            {appointment.specialization}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <FiCalendar className="h-3.5 w-3.5" /> Date
          </span>
          <span className="font-semibold text-foreground">
            {appointment.appointmentDate}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <FiClock className="h-3.5 w-3.5" /> Time Slot
          </span>
          <span className="font-semibold text-foreground">
            {appointment.timeSlot}
          </span>
        </div>
        <div className="flex justify-between gap-2 border-t border-border pt-3">
          <span className="text-muted-foreground">Amount Paid</span>
          <span className="font-bold text-secondary">
            ৳{payment?.amount ?? appointment.fee} ({appointment.paymentStatus})
          </span>
        </div>
        <div className="flex justify-between gap-2 text-xs">
          <span className="text-muted-foreground">Transaction ID</span>
          <span className="truncate font-mono text-foreground">
            {appointment.transactionId}
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/dashboard/patient/appointments"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          <span>My Appointments</span>
          <FiArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/doctors"
          className="inline-flex flex-1 items-center justify-center rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary"
        >
          <span>Browse Doctors</span>
        </Link>
      </div>
    </div>
  );
}
