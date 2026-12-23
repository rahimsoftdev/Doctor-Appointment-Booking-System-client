import DoctorOverviewClient from "./component/DoctorOverviewClient";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Doctor Dashboard | MediCare",
  description:
    "View your live consultation stats, earnings charts, and recent patient visits.",
};

export default function DoctorDashboardPage() {
  return <DoctorOverviewClient />;
}
