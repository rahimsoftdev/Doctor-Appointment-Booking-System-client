"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCalendar,
  FiCreditCard,
  FiFileText,
  FiShield,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import {
  AppointmentStatusDonutChart,
  MonthlyTrendChart,
  SpecialtyDoctorsBarChart,
} from "@/components/dashboard/OverviewCharts";
import {
  OverviewErrorCard,
  OverviewLoadingSkeleton,
  OverviewStatCard,
  OverviewStatusBadge,
} from "@/components/dashboard/OverviewWidgets";
import { fetchAdminDashboardOverview } from "@/service/dashboardService";

// Real-time Admin Overview dashboard with MongoDB aggregations and Recharts visualizations
export default function AdminOverviewClient() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchAdminDashboardOverview();
      setOverview(data?.overview || null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not load admin dashboard statistics."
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
        const data = await fetchAdminDashboardOverview();
        if (!active) return;
        setOverview(data?.overview || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Could not load admin dashboard statistics."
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
    return <OverviewLoadingSkeleton cardCount={6} />;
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
    specialtyChart,
    recentAppointments,
    recentPayments,
  } = overview;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Admin Control Center
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
            Welcome back, {user?.name || "Admin"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live platform metrics across users, verified doctors, bookings, and
            Stripe payments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/admin/applications"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <span>Applications ({stats.pendingApplications})</span>
            <FiArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/admin/users"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <span>Manage Users</span>
          </Link>
        </div>
      </div>

      {/* 6 Real Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OverviewStatCard
          label="Total Users"
          value={stats.totalUsers}
          note="Registered patients, doctors & admins"
          icon={FiUsers}
          tone="primary"
        />
        <OverviewStatCard
          label="Verified Doctors"
          value={stats.totalDoctors}
          note="Active specialists on directory"
          icon={FiShield}
          tone="secondary"
        />
        <OverviewStatCard
          label="Pending Applications"
          value={stats.pendingApplications}
          note="Doctor requests awaiting review"
          icon={FiUserCheck}
          tone="amber"
        />
        <OverviewStatCard
          label="Total Appointments"
          value={stats.totalAppointments}
          note="All booked consultations"
          icon={FiCalendar}
          tone="primary"
        />
        <OverviewStatCard
          label="Platform Revenue"
          value={`৳${Number(stats.totalRevenue || 0).toLocaleString()}`}
          note="Verified paid Stripe transactions"
          icon={FiCreditCard}
          tone="emerald"
        />
        <OverviewStatCard
          label="Health Posts"
          value={stats.totalHealthPosts}
          note="Doctor precautionary awareness articles"
          icon={FiFileText}
          tone="secondary"
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MonthlyTrendChart
            title="6-Month Appointments & Revenue"
            subtitle="Monthly verified revenue (৳) alongside total consultation bookings"
            data={monthlyTrendChart}
            amountKey="revenue"
            amountLabel="Revenue"
          />
        </div>
        <div className="lg:col-span-5">
          <AppointmentStatusDonutChart
            title="Platform Booking Status"
            subtitle="Breakdown across all appointment stages"
            data={appointmentStatusChart}
          />
        </div>
      </div>

      {/* Specialty Distribution BarChart */}
      <SpecialtyDoctorsBarChart data={specialtyChart} />

      {/* Recent Appointments & Recent Payments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Appointments */}
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Recent Appointments
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest bookings across the platform
              </p>
            </div>
            <Link
              href="/dashboard/admin/appointments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View All</span>
              <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentAppointments.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No appointments booked yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {recentAppointments.map((apt) => (
                <div
                  key={apt._id || apt.id}
                  className="flex flex-col justify-between gap-2 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {apt.patientName} → {apt.doctorName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {apt.specialization} • {apt.appointmentDate} at{" "}
                      {apt.timeSlot}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-foreground">
                      ৳{Number(apt.fee || 0).toLocaleString()}
                    </span>
                    <OverviewStatusBadge status={apt.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Payments */}
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Recent Payments
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest Stripe-verified transactions
              </p>
            </div>
            <Link
              href="/dashboard/admin/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View All</span>
              <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentPayments.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No verified payments recorded yet.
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
                      {pay.patientName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {pay.doctorName} • {pay.transactionId}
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
