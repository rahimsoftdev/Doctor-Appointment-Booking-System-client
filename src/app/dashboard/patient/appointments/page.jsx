import Link from "next/link";
import { FiCalendar, FiClock, FiPlus } from "react-icons/fi";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "My Appointments | MediCare",
  description: "View your booked doctor appointments and payment status.",
};

// Inline sample appointments for initial UI preview
const MOCK_APPOINTMENTS = [
  {
    id: "APT-1024",
    doctorName: "Dr. Ayesha Rahman",
    specialization: "Cardiology",
    chamber: "MediCare Heart Center, Dhanmondi",
    appointmentDate: "2026-12-26",
    timeSlot: "10:30 AM",
    fee: 1200,
    status: "Approved",
    paymentStatus: "Paid",
  },
  {
    id: "APT-1029",
    doctorName: "Dr. Tariqul Islam",
    specialization: "Dermatology",
    chamber: "Skin & Laser Clinic, Banani",
    appointmentDate: "2026-12-28",
    timeSlot: "05:00 PM",
    fee: 900,
    status: "Paid",
    paymentStatus: "Paid",
  },
  {
    id: "APT-1031",
    doctorName: "Dr. Farhana Chowdhury",
    specialization: "Medicine",
    chamber: "Central Medical Complex, Uttara",
    appointmentDate: "2026-12-30",
    timeSlot: "10:00 AM",
    fee: 1000,
    status: "Pending",
    paymentStatus: "Unpaid",
  },
  {
    id: "APT-1012",
    doctorName: "Dr. Mahfuzur Karim",
    specialization: "Pediatrics",
    chamber: "Child Care Hospital, Mirpur-10",
    appointmentDate: "2026-12-18",
    timeSlot: "11:00 AM",
    fee: 850,
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: "APT-1007",
    doctorName: "Dr. Nusrat Jahan",
    specialization: "Neurology",
    chamber: "NeuroCare Specialist Hub, Panthapath",
    appointmentDate: "2026-12-12",
    timeSlot: "04:00 PM",
    fee: 1500,
    status: "Cancelled",
    paymentStatus: "Unpaid",
  },
];

const STATUS_BADGE_STYLES = {
  Approved: "bg-secondary-soft text-secondary",
  Paid: "bg-primary-soft text-primary",
  Pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  Completed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Cancelled: "bg-red-500/15 text-red-600 dark:text-red-400",
};

export default function PatientAppointmentsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your scheduled slots, consultation fees, and booking status.
          </p>
        </div>

        <Link
          href="/doctors"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <FiPlus className="h-4 w-4" />
          <span>Book New Slot</span>
        </Link>
      </div>

      {/* Mobile / Tablet Card View */}
      <div className="space-y-4 md:hidden">
        {MOCK_APPOINTMENTS.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-border bg-surface p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {item.id}
                </p>
                <h2 className="mt-0.5 text-base font-bold text-foreground">
                  {item.doctorName}
                </h2>
                <p className="text-xs font-medium text-secondary">
                  {item.specialization}
                </p>
              </div>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  STATUS_BADGE_STYLES[item.status] ||
                  "bg-surface-muted text-foreground"
                }`}
              >
                {item.status}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <FiCalendar className="h-3.5 w-3.5 text-primary" />
                {item.appointmentDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiClock className="h-3.5 w-3.5 text-primary" />
                {item.timeSlot}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="font-semibold text-foreground">
                Fee: ৳{item.fee}
              </span>
              <span
                className={`font-semibold ${
                  item.paymentStatus === "Paid"
                    ? "text-secondary"
                    : "text-amber-600 dark:text-amber-400"
                }`}
              >
                Payment: {item.paymentStatus}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden overflow-hidden rounded-3xl border border-border bg-surface shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Doctor</th>
                <th className="px-5 py-3.5">Date & Time</th>
                <th className="px-5 py-3.5">Fee</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_APPOINTMENTS.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-surface-muted/40"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-foreground">
                      {item.doctorName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.specialization} • {item.chamber}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-foreground">
                    <p className="font-medium">{item.appointmentDate}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.timeSlot}
                    </p>
                  </td>
                  <td className="px-5 py-4 font-semibold text-foreground">
                    ৳{item.fee}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-semibold ${
                        item.paymentStatus === "Paid"
                          ? "text-secondary"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {item.paymentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        STATUS_BADGE_STYLES[item.status] ||
                        "bg-surface-muted text-foreground"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
