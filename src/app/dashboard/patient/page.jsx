import Link from "next/link";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiUserPlus,
} from "react-icons/fi";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Patient Overview | MediCare",
  description: "Overview of your doctor appointments, payments, and care activity.",
};

// Inline sample data for initial patient overview UI
const PATIENT_STATS = [
  {
    label: "Total Appointments",
    value: "6",
    note: "All booked visits",
    icon: FiCalendar,
  },
  {
    label: "Upcoming Visits",
    value: "2",
    note: "Scheduled this week",
    icon: FiClock,
  },
  {
    label: "Completed Visits",
    value: "3",
    note: "Consultations finished",
    icon: FiCheckCircle,
  },
  {
    label: "Total Paid",
    value: "৳4,500",
    note: "Verified payments",
    icon: FiCreditCard,
  },
];

const UPCOMING_APPOINTMENTS = [
  {
    id: "APT-1024",
    doctorName: "Dr. Ayesha Rahman",
    specialization: "Cardiology",
    date: "2026-12-26",
    timeSlot: "10:30 AM",
    status: "Approved",
  },
  {
    id: "APT-1029",
    doctorName: "Dr. Tariqul Islam",
    specialization: "Dermatology",
    date: "2026-12-28",
    timeSlot: "05:00 PM",
    status: "Paid",
  },
];

export default function PatientDashboardPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
            Patient Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your upcoming doctor visits, appointment history, or apply to become a doctor.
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
            href="/dashboard/patient/become-doctor"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <FiUserPlus className="h-4 w-4" />
            <span>Become a Doctor</span>
          </Link>
        </div>
      </div>

      {/* Stats Overview Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PATIENT_STATS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-foreground">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
            </div>
          );
        })}
      </div>

      {/* Upcoming Appointments Summary */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Upcoming Appointments
            </h2>
            <p className="text-xs text-muted-foreground">
              Quick preview of your next scheduled visits
            </p>
          </div>
          <Link
            href="/dashboard/patient/appointments"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>View all</span>
            <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 divide-y divide-border">
          {UPCOMING_APPOINTMENTS.map((apt) => (
            <div
              key={apt.id}
              className="flex flex-col justify-between gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-foreground">
                  {apt.doctorName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {apt.specialization} • {apt.date} at {apt.timeSlot}
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary">
                {apt.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
