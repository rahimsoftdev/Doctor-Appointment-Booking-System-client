"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiShield,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import {
  AppointmentStatusDonutChart,
  MonthlyTrendChart,
} from "@/components/dashboard/OverviewCharts";
import {
  OverviewErrorCard,
  OverviewLoadingSkeleton,
  OverviewStatCard,
  OverviewStatusBadge,
} from "@/components/dashboard/OverviewWidgets";
import { fetchPatientDashboardOverview } from "@/service/dashboardService";

// Real-time Patient Overview dashboard with personal booking stats, charts & upcoming visits
export default function PatientOverviewClient() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchPatientDashboardOverview();
      setOverview(data?.overview || null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not load your patient dashboard statistics."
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
        const data = await fetchPatientDashboardOverview();
        if (!active) return;
        setOverview(data?.overview || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Could not load your patient dashboard statistics."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <OverviewLoadingSkeleton cardCount={4} />;
  }

  if (error || !overview) {
    return (
      <OverviewErrorCard
        message={error || "Overview data unavailable."}
        onRetry={loadOverview}
      />
    );
  }

  const {
    stats,
    appointmentStatusChart,
    monthlyTrendChart,
    upcomingList,
    recentPayments,
  } = overview;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Patient Health Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
            Hello, {user?.name || "Patient"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your booked consultations, payment history, and upcoming
            specialist visits.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <span>Find Doctors</span>
            <FiArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/health-tips"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <FiShield className="h-4 w-4" />
            <span>Health Alerts</span>
          </Link>
        </div>
      </div>

      {/* 4 Real Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewStatCard
          label="Total Bookings"
          value={stats.totalAppointments}
          note={`${stats.cancelledAppointments} cancelled`}
          icon={FiCalendar}
          tone="primary"
        />
        <OverviewStatCard
          label="Upcoming Visits"
          value={stats.upcomingAppointments}
          note="Active scheduled consultations"
          icon={FiClock}
          tone="amber"
        />
        <OverviewStatCard
          label="Completed Visits"
          value={stats.completedAppointments}
          note="Consultations finished"
          icon={FiCheckCircle}
          tone="emerald"
        />
        <OverviewStatCard
          label="Total Paid"
          value={`৳${Number(stats.totalSpent || 0).toLocaleString()}`}
          note="Verified online payments"
          icon={FiCreditCard}
          tone="secondary"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MonthlyTrendChart
            title="6-Month Visits & Payments"
            subtitle="Monthly consultation spending (৳) and booked visits"
            data={monthlyTrendChart}
            amountKey="spent"
            amountLabel="Paid"
          />
        </div>
        <div className="lg:col-span-5">
          <AppointmentStatusDonutChart
            title="My Booking Status"
            subtitle="Breakdown across all your appointments"
            data={appointmentStatusChart}
          />
        </div>
      </div>

      {/* Upcoming Appointments & Recent Payments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Appointments */}
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Upcoming Appointments
              </h2>
              <p className="text-xs text-muted-foreground">
                Your next scheduled specialist visits
              </p>
            </div>
            <Link
              href="/dashboard/patient/appointments"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <span>View All</span>
              <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingList.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border p-6 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                No upcoming visits scheduled yet.
              </p>
              <Link
                href="/doctors"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <span>Browse Verified Doctors →</span>
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {upcomingList.map((apt) => (
                <div
                  key={apt._id || apt.id}
                  className="flex flex-col justify-between gap-2.5 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {apt.doctorName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {apt.specialization} • {apt.appointmentDate} at{" "}
                      {apt.timeSlot}
                    </p>
                  </div>
                  <OverviewStatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Payments */}
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Recent Payments
            </h2>
            <p className="text-xs text-muted-foreground">
              Your Stripe-verified consultation receipts
            </p>
          </div>

          {recentPayments.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No payment records yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {recentPayments.map((pay) => (
                <div
                  key={pay._id || pay.id}
                  className="flex flex-col justify-between gap-2 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {pay.doctorName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {pay.transactionId}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-extrabold text-secondary">
                      ৳{Number(pay.amount || 0).toLocaleString()}
                    </span>
                    <OverviewStatusBadge status={pay.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
