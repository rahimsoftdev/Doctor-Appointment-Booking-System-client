import ProfileSettingsForm from "@/components/dashboard/ProfileSettingsForm";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Doctor Settings | MediCare",
  description: "Edit your doctor profile details and photo.",
};

export default function DoctorSettingsPage() {
  return <ProfileSettingsForm />;
}
