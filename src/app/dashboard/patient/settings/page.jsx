import ProfileSettingsForm from "@/components/dashboard/ProfileSettingsForm";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Patient Settings | MediCare",
  description: "Edit your patient profile details and photo.",
};

export default function PatientSettingsPage() {
  return <ProfileSettingsForm />;
}
