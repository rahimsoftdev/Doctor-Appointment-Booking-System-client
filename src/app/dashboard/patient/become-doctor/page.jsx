import BecomeDoctorForm from "./component/BecomeDoctorForm";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "Become a Doctor | MediCare",
  description: "Apply to join MediCare as a verified doctor.",
};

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

export default function BecomeDoctorPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
          Become a Doctor
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Fill in your details below to apply. Once an admin approves your
          request, you can access the Doctor Dashboard.
        </p>

        <BecomeDoctorForm specialties={SPECIALTY_OPTIONS} />
      </div>
    </div>
  );
}
