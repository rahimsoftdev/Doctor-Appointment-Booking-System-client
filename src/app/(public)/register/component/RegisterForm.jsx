"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  FiCamera,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import { registerAccount, uploadImageToImgbb } from "@/lib/api";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath, getSafeRedirectTarget } from "@/lib/auth";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB limit

// Simple split Register page: image on left (desktop only), clean form on right
export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthLoading, setUser } = useAuth();
  const redirectTarget = searchParams.get("redirect");
  const fileInputRef = useRef(null);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Optional profile image upload + preview state
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageError, setImageError] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Redirect already-authenticated users directly to their role dashboard
  useEffect(() => {
    if (isAuthLoading || !user) return;
    router.replace(getDashboardPath(user.role));
  }, [isAuthLoading, user, router]);

  // Revoke local object URL when preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  // Validate selected file and generate an instant small avatar preview
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    setImageError("");
    setServerError("");

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Image size must be 2MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedImageFile(file);
    setUploadedImageUrl("");
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  // Remove selected photo and reset file input
  const handleRemoveImage = () => {
    setSelectedImageFile(null);
    setUploadedImageUrl("");
    setImagePreviewUrl("");
    setImageError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle registration with optional ImgBB photo upload + account fields
  const onSubmit = async (values) => {
    setServerError("");
    setSuccessMessage("");

    try {
      let profileImageUrl = uploadedImageUrl;

      if (selectedImageFile && !profileImageUrl) {
        setIsUploadingImage(true);
        try {
          profileImageUrl = await uploadImageToImgbb(selectedImageFile);
          setUploadedImageUrl(profileImageUrl);
        } finally {
          setIsUploadingImage(false);
        }
      }

      const data = await registerAccount({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        password: values.password,
        ...(profileImageUrl ? { image: profileImageUrl } : {}),
      });

      const createdUser = data?.user || null;
      if (createdUser) {
        setUser(createdUser);
      }

      setSuccessMessage("Account created successfully! Redirecting...");
      router.replace(
        getSafeRedirectTarget(redirectTarget, createdUser?.role)
      );
      router.refresh();
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          err?.message ||
          "Could not create account. Please check your details and try again."
      );
    }
  };

  if (isAuthLoading || user) {
    return (
      <div className="mx-auto flex min-h-[480px] max-w-5xl flex-col items-center justify-center rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        <p className="mt-4 text-sm font-medium text-muted-foreground">
          {user ? "Redirecting to your dashboard..." : "Checking authentication..."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left image: hidden on mobile/tablet, visible on laptop+ */}
        <div className="relative hidden min-h-[520px] overflow-hidden bg-gradient-to-b from-primary-soft/60 to-surface-muted lg:col-span-5 lg:block">
          <Image
            src="/images/auth-doctor.jpg"
            alt="Verified medical specialist portrait"
            fill
            sizes="(min-width: 1024px) 440px, 0px"
            priority
            className="object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              MediCare Portal
            </p>
            <p className="mt-1 text-base font-bold leading-snug">
              Trusted Specialists, Easy Online Booking
            </p>
          </div>
        </div>

        {/* Right simple form */}
        <div className="p-6 sm:p-8 lg:col-span-7">
          <div className="text-center lg:text-left">
            <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
              Create Account
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign up to book and manage your doctor appointments
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-4"
          >
            {/* Optional Profile Photo Upload + Small Circular Preview */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-muted text-muted-foreground">
                  {imagePreviewUrl ? (
                    <Image
                      src={imagePreviewUrl}
                      alt="Selected profile photo preview"
                      width={56}
                      height={56}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FiCamera className="h-5 w-5" />
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Profile Photo{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      (Optional)
                    </span>
                  </p>
                  <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                    {selectedImageFile
                      ? selectedImageFile.name
                      : "JPG, PNG or WebP (Max 2MB)"}
                  </p>
                  {imageError && (
                    <p className="mt-0.5 text-xs font-medium text-red-500">
                      {imageError}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="reg-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="sr-only"
                />
                <label
                  htmlFor="reg-photo"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
                >
                  <FiCamera className="h-3.5 w-3.5" />
                  <span>{imagePreviewUrl ? "Change" : "Upload Photo"}</span>
                </label>

                {imagePreviewUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="Remove selected photo"
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-red-500/50 hover:text-red-500 cursor-pointer"
                  >
                    <FiTrash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            {/* Full Name & Email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Full Name
                </label>
                <div className="relative">
                  <FiUser className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="reg-name"
                    type="text"
                    placeholder="Your name"
                    {...register("name", {
                      required: "Full name is required.",
                      minLength: {
                        value: 2,
                        message: "Name must be at least 2 characters.",
                      },
                    })}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="you@example.com"
                    {...register("email", {
                      required: "Email address is required.",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Please enter a valid email address.",
                      },
                    })}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            {/* Phone Number & Address */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-phone"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <FiPhone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="reg-phone"
                    type="tel"
                    placeholder="+8801XXXXXXXXX"
                    {...register("phone", {
                      required: "Phone number is required.",
                      minLength: {
                        value: 8,
                        message: "Please enter a valid phone number.",
                      },
                    })}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-address"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Address
                </label>
                <div className="relative">
                  <FiMapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="reg-address"
                    type="text"
                    placeholder="City / Area"
                    {...register("address", {
                      required: "Address is required.",
                      minLength: {
                        value: 3,
                        message: "Please enter a valid address.",
                      },
                    })}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                {errors.address && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.address.message}
                  </p>
                )}
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-password"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Password
                </label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min 6 characters"
                    {...register("password", {
                      required: "Password is required.",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters.",
                      },
                    })}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? (
                      <FiEyeOff className="h-4 w-4" />
                    ) : (
                      <FiEye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="reg-confirm-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter password"
                    {...register("confirmPassword", {
                      required: "Please confirm your password.",
                      validate: (val, formValues) =>
                        val === formValues.password ||
                        "Passwords do not match.",
                    })}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            {serverError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500">
                {serverError}
              </p>
            )}

            {successMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-secondary/30 bg-secondary-soft px-3.5 py-2.5 text-xs font-medium text-secondary">
                <FiCheckCircle className="h-4 w-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || isUploadingImage}
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {isUploadingImage
                ? "Uploading photo..."
                : isSubmitting
                  ? "Creating account..."
                  : "Create Account"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium text-muted-foreground">OR</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <GoogleAuthButton
            redirectTarget={redirectTarget}
            onError={setServerError}
          />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={
                redirectTarget
                  ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                  : "/login"
              }
              className="font-semibold text-primary hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
