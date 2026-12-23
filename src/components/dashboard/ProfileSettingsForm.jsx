"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FiAlertCircle,
  FiCamera,
  FiCheckCircle,
  FiClock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShield,
  FiUser,
  FiX,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { uploadImageToImgbb } from "@/lib/api";
import { ROLE_LABELS } from "@/lib/auth";
import { updateMyProfile } from "@/service/userService";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

const profileSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name cannot exceed 80 characters."),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number cannot exceed 30 characters.")
    .refine(
      (val) => !val || /^[+\d\s()-]{6,30}$/.test(val),
      "Enter a valid phone number."
    ),
  address: z
    .string()
    .trim()
    .max(200, "Address cannot exceed 200 characters."),
});

// Shared Profile & Account Settings component for Admin, Doctor, and Patient
export default function ProfileSettingsForm() {
  const { user, setUser } = useAuth();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [imageError, setImageError] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSettingsSchema),
    values: {
      name: user?.name || "",
      phone: user?.phone || "",
      address: user?.address || "",
    },
  });

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setImageError("");
    setFeedback({ type: "", message: "" });

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Profile image must be 2MB or smaller.");
      event.target.value = "";
      return;
    }

    setPhotoRemoved(false);
    setSelectedFile(file);
    setLocalPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setLocalPreviewUrl("");
    setPhotoRemoved(true);
    setImageError("");
    setFileInputKey((prev) => prev + 1);
  };

  const onSubmit = async (values) => {
    setFeedback({ type: "", message: "" });
    setImageError("");

    try {
      let imageUrl = photoRemoved ? "" : user?.image || "";

      if (selectedFile) {
        setIsUploadingImage(true);
        try {
          imageUrl = await uploadImageToImgbb(selectedFile);
        } finally {
          setIsUploadingImage(false);
        }
      }

      const data = await updateMyProfile({
        name: values.name.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        image: imageUrl,
      });

      if (data?.user) {
        setUser(data.user);
      }

      setSelectedFile(null);
      setLocalPreviewUrl("");
      setPhotoRemoved(false);
      setFileInputKey((prev) => prev + 1);

      setFeedback({
        type: "success",
        message: data?.message || "Your profile has been updated.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "Could not update profile. Please try again.",
      });
    }
  };

  const activePhotoUrl = photoRemoved
    ? ""
    : localPreviewUrl || user?.image || "";
  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";
  const roleLabel = ROLE_LABELS[user?.role] || "User";
  const isBusy = isSubmitting || isUploadingImage;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your personal details and profile photo for your {roleLabel}{" "}
          account.
        </p>
      </div>

      {feedback.message && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300"
              : "border-secondary/25 bg-secondary-soft text-secondary"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === "error" ? (
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback({ type: "", message: "" })}
            aria-label="Dismiss message"
            className="opacity-75 hover:opacity-100 cursor-pointer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-7"
      >
        {/* Profile Avatar Section */}
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {activePhotoUrl ? (
              <Image
                src={activePhotoUrl}
                alt={user?.name || "Profile photo"}
                width={72}
                height={72}
                unoptimized
                className="h-18 w-18 shrink-0 rounded-full border border-border object-cover"
              />
            ) : (
              <span className="inline-flex h-18 w-18 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary-soft text-2xl font-bold text-primary">
                {userInitial}
              </span>
            )}

            <div>
              <p className="text-base font-bold text-foreground">
                {user?.name || "Your Profile"}
              </p>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                <FiShield className="h-3 w-3" />
                <span>{roleLabel}</span>
              </span>
              {imageError && (
                <p className="mt-1.5 text-xs text-red-500">{imageError}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              key={fileInputKey}
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
            >
              <FiCamera className="h-3.5 w-3.5" />
              <span>{activePhotoUrl ? "Change Photo" : "Upload Photo"}</span>
            </button>

            {activePhotoUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-400 cursor-pointer"
              >
                <FiX className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        {/* Account & Editable Fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-name"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Full Name
            </label>
            <div className="relative">
              <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="settings-name"
                type="text"
                placeholder="Enter your full name"
                {...register("name")}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Email Address
            </label>
            <div className="relative">
              <FiMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="settings-email"
                type="email"
                value={user?.email || ""}
                readOnly
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-border bg-surface-muted py-2.5 pl-10 pr-3.5 text-sm text-muted-foreground outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-phone"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Phone Number
            </label>
            <div className="relative">
              <FiPhone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="settings-phone"
                type="tel"
                placeholder="+880 1700-000000"
                {...register("phone")}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-red-500">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="settings-address"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Address
            </label>
            <div className="relative">
              <FiMapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="settings-address"
                type="text"
                placeholder="City, area, or street address"
                {...register("address")}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
            {errors.address && (
              <p className="mt-1 text-xs text-red-500">
                {errors.address.message}
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
          {user?.role === "doctor" ? (
            <Link
              href="/dashboard/doctor/schedule"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-primary hover:underline sm:justify-start"
            >
              <FiClock className="h-3.5 w-3.5" />
              <span>Edit Consultation Schedule, Bio & Fee →</span>
            </Link>
          ) : (
            <span className="text-xs text-muted-foreground">
              Changes take effect immediately across your dashboard.
            </span>
          )}

          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
          >
            {isUploadingImage
              ? "Uploading photo..."
              : isSubmitting
                ? "Saving..."
                : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
