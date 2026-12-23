import DoctorHealthPostForm from "../component/DoctorHealthPostForm";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Create Health Post | MediCare",
  description:
    "Write and publish a precautionary health alert with disease risks and remedies.",
};

export default function NewDoctorHealthPostPage() {
  return <DoctorHealthPostForm />;
}
