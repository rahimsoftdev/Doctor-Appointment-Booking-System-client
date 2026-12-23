import ProfileSettingsForm from "@/components/dashboard/ProfileSettingsForm";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Admin Settings | MediCare",
  description: "Edit your admin profile details and photo.",
};

export default function AdminSettingsPage() {
  return <ProfileSettingsForm />;
}
