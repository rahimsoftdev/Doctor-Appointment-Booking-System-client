"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiAlertCircle, FiCheckCircle, FiClock } from "react-icons/fi";
import {
  fetchMyDoctorApplication,
  submitDoctorApplication,
} from "@/service/doctorApplicationService";

// Zod validation schema for the Become a Doctor application form
const becomeDoctorSchema = z.object({
  specialization: z
    .string()
    .trim()
    .min(1, "Please select a specialization."),
  licenseNumber: z
    .string()
    .trim()
    .min(4, "BMDC license number must be at least 4 characters.")
    .max(40, "BMDC license number is too long.")
    .regex(
      /^[A-Za-z0-9-]+$/,
      "Use only letters, numbers, and hyphens (-)."
    ),
  qualification: z
    .string()
    .trim()
    .min(3, "Enter your qualification (e.g. MBBS, FCPS).")
    .max(120, "Qualification is too long."),
  experienceYears: z
    .string()
    .trim()
    .min(1, "Experience is required.")
    .refine(
      (val) => !Number.isNaN(Number(val)) && Number.isInteger(Number(val)),
      "Enter a whole number."
    )
    .refine(
      (val) => Number(val) >= 0 && Number(val) <= 60,
      "Experience must be between 0 and 60 years."
    ),
  consultationFee: z
    .string()
    .trim()
    .min(1, "Consultation fee is required.")
    .refine((val) => !Number.isNaN(Number(val)), "Enter a valid amount.")
    .refine(
      (val) => Number(val) >= 100 && Number(val) <= 50000,
      "Fee must be between ৳100 and ৳50,000."
    ),
  chamberAddress: z
    .string()
    .trim()
    .min(6, "Please enter your chamber address.")
    .max(200, "Chamber address is too long."),
  bio: z
    .string()
    .trim()
    .min(20, "Bio must be at least 20 characters.")
    .max(500, "Bio cannot exceed 500 characters."),
});

function inputClass(hasError) {
  return `w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none ${
    hasError
      ? "border-red-500 focus:border-red-500"
      : "border-border focus:border-primary"
  }`;
}

// Simple, user-friendly Become a Doctor form powered by React Hook Form + Zod
export default function BecomeDoctorForm({ specialties = [] }) {
  const [existingApplication, setExistingApplication] = useState(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(becomeDoctorSchema),
    defaultValues: {
      specialization: specialties[0] || "Cardiology",
      licenseNumber: "",
      qualification: "",
      experienceYears: "",
      consultationFee: "",
      chamberAddress: "",
      bio: "",
    },
  });

  // Load current user's latest application status on mount
  useEffect(() => {
    let active = true;

    async function loadApplicationStatus() {
      try {
        const data = await fetchMyDoctorApplication();
        if (!active) return;
        setExistingApplication(data?.application || null);
      } catch {
        // Keep form usable if status check fails
      } finally {
        if (active) {
          setIsCheckingStatus(false);
        }
      }
    }

    loadApplicationStatus();

    return () => {
      active = false;
    };
  }, []);

  const onSubmit = async (values) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const data = await submitDoctorApplication({
        specialization: values.specialization,
        licenseNumber: values.licenseNumber,
        qualification: values.qualification,
        experienceYears: Number(values.experienceYears),
        consultationFee: Number(values.consultationFee),
        chamberAddress: values.chamberAddress,
        bio: values.bio,
      });

      setExistingApplication(data?.application || null);
      setSuccessMessage(
        data?.message || "Application submitted! Waiting for admin approval."
      );
      reset();
    } catch (err) {
      const firstValidationError = err?.response?.data?.errors?.[0]?.message;
      setServerError(
        firstValidationError ||
          err?.response?.data?.message ||
          "Could not submit application. Please try again."
      );
    }
  };

  if (isCheckingStatus) {
    return (
      <div className="mt-6 flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-border bg-background/60 p-6 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        <p className="mt-3 text-sm font-medium text-muted-foreground">
          Checking application status...
        </p>
      </div>
    );
  }

  if (existingApplication?.status === "Pending") {
    return (
      <div className="mt-6 space-y-4 rounded-2xl border border-border bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-foreground">
            <FiClock className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold">Application Under Review</h2>
          </div>
          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            Pending
          </span>
        </div>

        {successMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-secondary/30 bg-secondary-soft px-4 py-3 text-xs font-medium text-secondary">
            <FiCheckCircle className="h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          Your doctor application has been submitted and is waiting for admin
          approval.
        </p>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Specialization</p>
            <p className="mt-0.5 font-semibold text-foreground">
              {existingApplication.specialization}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">BMDC License No.</p>
            <p className="mt-0.5 font-semibold text-foreground">
              {existingApplication.licenseNumber}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Qualification</p>
            <p className="mt-0.5 font-semibold text-foreground">
              {existingApplication.qualification}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Consultation Fee</p>
            <p className="mt-0.5 font-semibold text-foreground">
              ৳{existingApplication.consultationFee}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
      {existingApplication?.status === "Rejected" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-500">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">
              Your previous application was rejected.
            </p>
            {existingApplication.rejectionReason && (
              <p className="mt-0.5">
                Reason: {existingApplication.rejectionReason}
              </p>
            )}
          </div>
        </div>
      )}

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
            {...register("specialization")}
            className={inputClass(Boolean(errors.specialization))}
          >
            {specialties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {errors.specialization && (
            <p className="mt-1 text-xs font-medium text-red-500">
              {errors.specialization.message}
            </p>
          )}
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
            type="text"
            placeholder="e.g. BMDC-A-54321"
            {...register("licenseNumber")}
            className={inputClass(Boolean(errors.licenseNumber))}
          />
          {errors.licenseNumber && (
            <p className="mt-1 text-xs font-medium text-red-500">
              {errors.licenseNumber.message}
            </p>
          )}
        </div>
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
          type="text"
          placeholder="e.g. MBBS, FCPS (Cardiology)"
          {...register("qualification")}
          className={inputClass(Boolean(errors.qualification))}
        />
        {errors.qualification && (
          <p className="mt-1 text-xs font-medium text-red-500">
            {errors.qualification.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="doc-experience"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Experience (Years)
          </label>
          <input
            id="doc-experience"
            type="number"
            min="0"
            placeholder="e.g. 5"
            {...register("experienceYears")}
            className={inputClass(Boolean(errors.experienceYears))}
          />
          {errors.experienceYears && (
            <p className="mt-1 text-xs font-medium text-red-500">
              {errors.experienceYears.message}
            </p>
          )}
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
            type="number"
            min="100"
            placeholder="e.g. 1200"
            {...register("consultationFee")}
            className={inputClass(Boolean(errors.consultationFee))}
          />
          {errors.consultationFee && (
            <p className="mt-1 text-xs font-medium text-red-500">
              {errors.consultationFee.message}
            </p>
          )}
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
          type="text"
          placeholder="e.g. MediCare Center, Dhanmondi, Dhaka"
          {...register("chamberAddress")}
          className={inputClass(Boolean(errors.chamberAddress))}
        />
        {errors.chamberAddress && (
          <p className="mt-1 text-xs font-medium text-red-500">
            {errors.chamberAddress.message}
          </p>
        )}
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
          rows={3}
          placeholder="Briefly describe your experience and expertise..."
          {...register("bio")}
          className={inputClass(Boolean(errors.bio))}
        />
        {errors.bio && (
          <p className="mt-1 text-xs font-medium text-red-500">
            {errors.bio.message}
          </p>
        )}
      </div>

      {serverError && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500">
          {serverError}
        </p>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-secondary/30 bg-secondary-soft px-4 py-3 text-xs font-medium text-secondary">
          <FiCheckCircle className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
      >
        {isSubmitting ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}
