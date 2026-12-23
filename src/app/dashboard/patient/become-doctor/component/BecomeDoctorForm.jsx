"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiCheckCircle } from "react-icons/fi";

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
  const [submitted, setSubmitted] = useState(false);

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

  const onSubmit = async () => {
    setSubmitted(false);
    await new Promise((resolve) => setTimeout(resolve, 400));
    setSubmitted(true);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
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

      {submitted && (
        <div className="flex items-center gap-2 rounded-xl border border-secondary/30 bg-secondary-soft px-4 py-3 text-xs font-medium text-secondary">
          <FiCheckCircle className="h-4 w-4 shrink-0" />
          <span>Application submitted! Waiting for admin approval.</span>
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
