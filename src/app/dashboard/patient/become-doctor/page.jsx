import BecomeDoctorForm from "./component/BecomeDoctorForm";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Become a Doctor | MediCare",
  description: "Apply to join MediCare as a verified medical specialist.",
};

// Inline mock options & sample preview data for this page
const SPECIALTY_OPTIONS = [
  "Cardiology",
  "Dermatology",
  "Medicine",
  "Pediatrics",
  "Neurology",
  "Orthopedics",
  "Eye Care",
  "Dental",
];

const MOCK_SAMPLE_APPLICATION = {
  specialization: "Cardiology",
  qualification: "MBBS, FCPS (Cardiology)",
  consultationFee: 1200,
  licenseNumber: "BMDC-A-48210",
  status: "Pending",
};

export default function BecomeDoctorPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
          Become a Doctor
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fill out your professional details to apply. Once approved by an admin,
          you will unlock the Doctor Dashboard to set your appointment schedule.
        </p>
      </div>

      <BecomeDoctorForm
        specialties={SPECIALTY_OPTIONS}
        initialApplication={MOCK_SAMPLE_APPLICATION}
      />
    </div>
  );
}
