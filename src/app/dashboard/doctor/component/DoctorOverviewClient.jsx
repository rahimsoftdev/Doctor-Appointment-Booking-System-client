"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiFileText,
  FiPlus,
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
import { fetchDoctorDashboardOverview } from "@/service/dashboardService";

// Real-time Doctor Overview dashboard scoped to the signed-in specialist
export default function DoctorOverviewClient() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchDoctorDashboardOverview();
      setOverview(data?.overview || null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not load doctor dashboard statistics."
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
        const data = await fetchDoctorDashboardOverview();
        if (!active) return;
        setOverview(data?.overview || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Could not load doctor dashboard statistics."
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
    recentAppointments,
  } = overview;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Doctor Practice Overview
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
            Welcome, {user?.name || "Doctor"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your patient bookings, consultation earnings, schedule, and
            health awareness posts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/doctor/schedule"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <FiClock className="h-4 w-4" />
            <span>Manage Schedule</span>
          </Link>
          <Link
            href="/dashboard/doctor/posts/new"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <FiPlus className="h-4 w-4" />
            <span>New Health Post</span>
          </Link>
        </div>
      </div>

      {/* 4 Real Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewStatCard
          label="Total Appointments"
          value={stats.totalAppointments}
          note={`${stats.upcomingAppointments} upcoming scheduled`}
          icon={FiCalendar}
          tone="primary"
        />
        <OverviewStatCard
          label="Completed Visits"
          value={stats.completedAppointments}
          note="Finished patient consultations"
          icon={FiCheckCircle}
          tone="emerald"
        />
        <OverviewStatCard
          label="Total Earnings"
          value={`৳${Number(stats.totalEarnings || 0).toLocaleString()}`}
          note="Verified consultation payments"
          icon={FiCreditCard}
          tone="secondary"
        />
        <OverviewStatCard
          label="Health Posts"
          value={stats.totalHealthPosts}
          note={`${stats.approvedPosts} approved on public alerts`}
          icon={FiFileText}
          tone="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MonthlyTrendChart
            title="6-Month Consultations & Earnings"
            subtitle="Monthly consultation income (৳) and patient bookings"
            data={monthlyTrendChart}
            amountKey="earnings"
            amountLabel="Earnings"
          />
        </div>
        <div className="lg:col-span-5">
          <AppointmentStatusDonutChart
            title="My Appointment Breakdown"
            subtitle="Patient bookings grouped by current status"
            data={appointmentStatusChart}
          />
        </div>
      </div>

      {/* Recent Patient Appointments */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Recent Patient Appointments
            </h2>
            <p className="text-xs text-muted-foreground">
              Latest bookings assigned to your schedule
            </p>
          </div>
          <Link
            href="/dashboard/doctor/appointments"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>Manage All</span>
            <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentAppointments.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">
            You do not have any patient appointments yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-border">
            {recentAppointments.map((apt) => (
              <div
                key={apt._id || apt.id}
                className="flex flex-col justify-between gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">
                    {apt.patientName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {apt.appointmentDate} at {apt.timeSlot} •{" "}
                    <span className="italic">{apt.symptoms}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-foreground">
                    ৳{Number(apt.fee || 0).toLocaleString()}
                  </span>
                  <OverviewStatusBadge status={apt.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
