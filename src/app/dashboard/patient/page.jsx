import PatientOverviewClient from "./component/PatientOverviewClient";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Patient Overview | MediCare",
  description:
    "Live overview of your doctor appointments, spending charts, and upcoming visits.",
};

export default function PatientDashboardPage() {
  return <PatientOverviewClient />;
}
