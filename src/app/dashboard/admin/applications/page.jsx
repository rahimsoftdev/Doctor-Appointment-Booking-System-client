import DoctorApplicationsManager from "./component/DoctorApplicationsManager";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Doctor Applications | MediCare Admin",
  description: "Review, approve, or reject doctor onboarding applications.",
};

export default function AdminDoctorApplicationsPage() {
  return <DoctorApplicationsManager />;
}
