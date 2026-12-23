"use client";

import { useState } from "react";
import { FiCheckCircle, FiUserPlus } from "react-icons/fi";

// Interactive UI form for doctor application (submits preview state until backend is wired)
export default function BecomeDoctorForm({ specialties = [], initialApplication }) {
  const [formState, setFormState] = useState({
    specialization: specialties[0] || "Cardiology",
    qualification: "",
    experienceYears: "",
    consultationFee: "",
    chamberAddress: "",
    licenseNumber: "",
    bio: "",
  });
  const [submittedApplication, setSubmittedApplication] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmittedApplication({
      ...formState,
      status: "Pending",
      submittedAt: new Date().toLocaleDateString(),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Application Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-border bg-surface p-6 shadow-xs lg:col-span-7"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="doc-specialization"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Specialization
            </label>
            <select
              id="doc-specialization"
              name="specialization"
              value={formState.specialization}
              onChange={handleChange}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              {specialties.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="doc-qualification"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Qualification
            </label>
            <input
              id="doc-qualification"
              name="qualification"
              type="text"
              required
              placeholder="e.g. MBBS, FCPS (Medicine)"
              value={formState.qualification}
              onChange={handleChange}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="doc-experience"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Experience (Years)
            </label>
            <input
              id="doc-experience"
              name="experienceYears"
              type="number"
              min="0"
              required
              placeholder="e.g. 5"
              value={formState.experienceYears}
              onChange={handleChange}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="doc-fee"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Consultation Fee (৳)
            </label>
            <input
              id="doc-fee"
              name="consultationFee"
              type="number"
              min="0"
              required
              placeholder="e.g. 1000"
              value={formState.consultationFee}
              onChange={handleChange}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="doc-license"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              BMDC License No.
            </label>
            <input
              id="doc-license"
              name="licenseNumber"
              type="text"
              required
              placeholder="e.g. A-54321"
              value={formState.licenseNumber}
              onChange={handleChange}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="doc-chamber"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Chamber Address
          </label>
          <input
            id="doc-chamber"
            name="chamberAddress"
            type="text"
            required
            placeholder="e.g. MediCare Health Center, Dhanmondi, Dhaka"
            value={formState.chamberAddress}
            onChange={handleChange}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="doc-bio"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Short Bio
          </label>
          <textarea
            id="doc-bio"
            name="bio"
            rows={3}
            required
            placeholder="Briefly describe your clinical experience and areas of expertise..."
            value={formState.bio}
            onChange={handleChange}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        {submittedApplication && (
          <div className="flex items-start gap-2.5 rounded-xl border border-secondary/30 bg-secondary-soft px-4 py-3 text-xs font-medium text-secondary">
            <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Preview submitted! Once backend API is connected, admin approval
              will activate your Doctor account and schedule.
            </span>
          </div>
        )}

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer"
        >
          <FiUserPlus className="h-4 w-4" />
          <span>Submit Application</span>
        </button>
      </form>

      {/* Sample Status Preview Card */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <span className="inline-flex rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            {submittedApplication?.status || initialApplication.status} Preview
          </span>
          <h2 className="mt-3 text-lg font-bold text-foreground">
            How Approval Works
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Submit your medical credentials and chamber details. After an admin
            reviews and approves your application, your role upgrades to Doctor
            and you can set your weekly consultation slots.
          </p>

          <div className="mt-5 space-y-2.5 rounded-2xl border border-border bg-background p-4 text-xs">
            <p className="font-semibold text-foreground">
              Sample Application Data:
            </p>
            <p className="text-muted-foreground">
              Specialty:{" "}
              <span className="font-medium text-foreground">
                {submittedApplication?.specialization ||
                  initialApplication.specialization}
              </span>
            </p>
            <p className="text-muted-foreground">
              Qualification:{" "}
              <span className="font-medium text-foreground">
                {submittedApplication?.qualification ||
                  initialApplication.qualification}
              </span>
            </p>
            <p className="text-muted-foreground">
              Fee:{" "}
              <span className="font-medium text-foreground">
                ৳
                {submittedApplication?.consultationFee ||
                  initialApplication.consultationFee}
              </span>
            </p>
            <p className="text-muted-foreground">
              License:{" "}
              <span className="font-medium text-foreground">
                {submittedApplication?.licenseNumber ||
                  initialApplication.licenseNumber}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
