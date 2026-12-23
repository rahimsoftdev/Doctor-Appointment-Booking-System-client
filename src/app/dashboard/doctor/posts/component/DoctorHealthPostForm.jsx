"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowLeft,
  FiCheckCircle,
  FiImage,
  FiLink2,
  FiPlus,
  FiShield,
  FiTrash2,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import HealthPostImage from "@/components/healthPosts/HealthPostImage";
import { uploadImageToImgbb } from "@/lib/api";
import { HEALTH_POST_CATEGORIES } from "@/lib/healthPosts";
import { createHealthPost, updateHealthPost } from "@/service/healthPostService";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const healthPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters.")
    .max(150, "Title cannot exceed 150 characters."),
  image: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Enter a valid http/https image URL or leave blank." }
    ),
  category: z.enum(HEALTH_POST_CATEGORIES, {
    error: "Please select a valid category.",
  }),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters.")
    .max(3000, "Description cannot exceed 3000 characters."),
  possibleDiseases: z
    .array(
      z.object({
        value: z
          .string()
          .trim()
          .min(2, "Disease name must be at least 2 characters.")
          .max(100, "Disease name cannot exceed 100 characters."),
      })
    )
    .min(1, "Add at least 1 possible disease.")
    .max(12, "You can list up to 12 possible diseases."),
  remedies: z
    .array(
      z.object({
        value: z
          .string()
          .trim()
          .min(3, "Prevention tip must be at least 3 characters.")
          .max(250, "Prevention tip cannot exceed 250 characters."),
      })
    )
    .min(1, "Add at least 1 prevention tip or remedy.")
    .max(12, "You can list up to 12 prevention steps."),
});

function buildDefaultValues(initialPost) {
  if (!initialPost) {
    return {
      title: "",
      image: "",
      category: HEALTH_POST_CATEGORIES[0],
      description: "",
      possibleDiseases: [{ value: "" }],
      remedies: [{ value: "" }],
    };
  }

  return {
    title: initialPost.title || "",
    image: initialPost.image || "",
    category: HEALTH_POST_CATEGORIES.includes(initialPost.category)
      ? initialPost.category
      : HEALTH_POST_CATEGORIES[0],
    description: initialPost.description || "",
    possibleDiseases:
      Array.isArray(initialPost.possibleDiseases) &&
      initialPost.possibleDiseases.length > 0
        ? initialPost.possibleDiseases.map((value) => ({ value }))
        : [{ value: "" }],
    remedies:
      Array.isArray(initialPost.remedies) && initialPost.remedies.length > 0
        ? initialPost.remedies.map((value) => ({ value }))
        : [{ value: "" }],
  };
}

function formatFileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Shared React Hook Form + Zod page form with ImgBB cover upload & live card preview
export default function DoctorHealthPostForm({ initialPost = null }) {
  const router = useRouter();
  const isEditing = Boolean(initialPost);
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [uploadedImgbbUrl, setUploadedImgbbUrl] = useState("");
  const [imageError, setImageError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(healthPostSchema),
    defaultValues: buildDefaultValues(initialPost),
  });

  const {
    fields: diseaseFields,
    append: appendDisease,
    remove: removeDisease,
  } = useFieldArray({
    control,
    name: "possibleDiseases",
  });

  const {
    fields: remedyFields,
    append: appendRemedy,
    remove: removeRemedy,
  } = useFieldArray({
    control,
    name: "remedies",
  });

  // Revoke object URL on unmount or file replacement
  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const watchedValues = useWatch({ control });
  const previewDiseases = (watchedValues?.possibleDiseases || [])
    .map((item) => item?.value?.trim())
    .filter(Boolean);
  const previewRemedies = (watchedValues?.remedies || [])
    .map((item) => item?.value?.trim())
    .filter(Boolean);
  const descriptionLength = watchedValues?.description?.length || 0;
  const activePreviewImage =
    localPreviewUrl || uploadedImgbbUrl || watchedValues?.image?.trim() || "";

  const processSelectedFile = (file) => {
    setImageError("");
    setSubmitError("");

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Please choose a JPG, PNG, or WebP image file.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Image size must be 5MB or smaller.");
      return;
    }

    setSelectedFile(file);
    setUploadedImgbbUrl("");
    setValue("image", "", { shouldValidate: false });
    setLocalPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0];
    processSelectedFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    processSelectedFile(file);
  };

  const handleRemoveSelectedImage = () => {
    setSelectedFile(null);
    setLocalPreviewUrl("");
    setUploadedImgbbUrl("");
    setImageError("");
    setValue("image", "", { shouldValidate: true });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values) => {
    setSubmitError("");
    setImageError("");

    try {
      let finalImageUrl = uploadedImgbbUrl || values.image.trim();

      // Upload selected file to ImgBB before creating/updating post
      if (selectedFile && !uploadedImgbbUrl) {
        setIsUploadingImage(true);
        try {
          finalImageUrl = await uploadImageToImgbb(selectedFile);
          setUploadedImgbbUrl(finalImageUrl);
        } finally {
          setIsUploadingImage(false);
        }
      }

      const payload = {
        title: values.title.trim(),
        image: finalImageUrl,
        category: values.category,
        description: values.description.trim(),
        possibleDiseases: values.possibleDiseases
          .map((item) => item.value.trim())
          .filter(Boolean),
        remedies: values.remedies
          .map((item) => item.value.trim())
          .filter(Boolean),
      };

      if (isEditing) {
        const postId = initialPost.id || initialPost._id;
        await updateHealthPost(postId, payload);
        router.push("/dashboard/doctor/posts?notice=updated");
      } else {
        await createHealthPost(payload);
        router.push("/dashboard/doctor/posts?notice=created");
      }
      router.refresh();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message ||
          err?.message ||
          "Could not save your precautionary post. Please check all fields."
      );
    }
  };

  const isBusy = isSubmitting || isUploadingImage;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Card */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/dashboard/doctor/posts"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <FiArrowLeft className="h-3.5 w-3.5" />
              <span>Back to My Health Posts</span>
            </Link>
            <h1 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
              {isEditing
                ? "Edit Health Precaution Post"
                : "Publish New Health Precaution Post"}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {isEditing
                ? "Update your cover photo, advisory details, disease risks, or remedies."
                : "Share a structured precautionary alert with patients. Upload a cover image via ImgBB and publish straight to Health Alerts."}
            </p>
          </div>

          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-2xl border border-secondary/25 bg-secondary-soft px-4 py-2.5 text-xs font-bold text-secondary">
            <FiShield className="h-4 w-4" />
            <span>Publishes as Approved</span>
          </div>
        </div>
      </div>

      {/* Main 2-column Editor + Live Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6 rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-8 lg:col-span-7"
        >
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-300"
            >
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Section 1: Cover Image Upload (ImgBB) */}
          <div className="space-y-3 rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <FiImage className="h-4 w-4 text-primary" />
                  <span>Cover Image (ImgBB Upload)</span>
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Upload a JPG, PNG, or WebP image (max 5MB) to highlight your
                  health alert.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowUrlInput((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
              >
                <FiLink2 className="h-3.5 w-3.5" />
                <span>
                  {showUrlInput ? "Hide URL Field" : "Or Paste Image URL"}
                </span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileInputChange}
              className="hidden"
            />

            {activePreviewImage ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="relative">
                  <HealthPostImage
                    src={activePreviewImage}
                    alt="Selected cover preview"
                    className="h-48 w-full object-cover"
                    containerClassName="relative h-48 overflow-hidden bg-primary-soft/50"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveSelectedImage}
                    aria-label="Remove cover image"
                    className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/75 text-white transition-colors hover:bg-red-600 cursor-pointer"
                  >
                    <FiX className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
                  <div className="min-w-0">
                    {selectedFile ? (
                      <p className="truncate font-semibold text-foreground">
                        {selectedFile.name}{" "}
                        <span className="font-normal text-muted-foreground">
                          ({formatFileSize(selectedFile.size)})
                        </span>
                      </p>
                    ) : (
                      <p className="truncate font-semibold text-foreground">
                        Hosted image ready
                      </p>
                    )}
                    <p className="text-[11px] text-secondary">
                      {uploadedImgbbUrl
                        ? "Uploaded to ImgBB"
                        : selectedFile
                          ? "Will upload automatically to ImgBB on publish"
                          : "Using hosted image URL"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 font-semibold text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
                  >
                    Change Photo
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                  isDragging
                    ? "border-primary bg-primary-soft/60"
                    : "border-border bg-surface hover:border-primary/60 hover:bg-primary-soft/25"
                }`}
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <FiUploadCloud className="h-6 w-6" />
                </span>
                <p className="mt-3 text-sm font-bold text-foreground">
                  Click to upload cover photo or drag & drop
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPG, PNG, or WebP up to 5MB • Hosted securely on ImgBB
                </p>
              </div>
            )}

            {imageError && (
              <p className="text-xs font-medium text-red-500">{imageError}</p>
            )}

            {showUrlInput && (
              <div className="pt-1">
                <label
                  htmlFor="health-post-image-url"
                  className="mb-1 block text-xs font-semibold text-muted-foreground"
                >
                  Direct Image URL (Optional fallback)
                </label>
                <input
                  id="health-post-image-url"
                  type="url"
                  placeholder="https://i.ibb.co/..."
                  {...register("image", {
                    onChange: () => {
                      setSelectedFile(null);
                      setLocalPreviewUrl("");
                      setUploadedImgbbUrl("");
                    },
                  })}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
                {errors.image && (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    {errors.image.message}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Title & Category */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="health-post-title"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Post Title <span className="text-red-500">*</span>
              </label>
              <input
                id="health-post-title"
                type="text"
                placeholder="e.g., Monsoon Dengue Fever Warning: Early Symptoms & Home Protection"
                {...register("title")}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
              />
              {errors.title && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="health-post-category"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Health Category <span className="text-red-500">*</span>
              </label>
              <select
                id="health-post-category"
                {...register("category")}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-primary"
              >
                {HEALTH_POST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                  {errors.category.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="health-post-description"
                  className="block text-sm font-semibold text-foreground"
                >
                  Precautionary Description{" "}
                  <span className="text-red-500">*</span>
                </label>
                <span className="text-xs font-medium text-muted-foreground">
                  {descriptionLength} / 3000
                </span>
              </div>
              <textarea
                id="health-post-description"
                rows={5}
                placeholder="Explain the health risk, early warning symptoms, who is most vulnerable, and when patients should see a doctor..."
                {...register("description")}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
              />
              {errors.description && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          {/* Section 3: Dynamic Possible Diseases */}
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-amber-700 dark:text-amber-300">
                  <FiAlertTriangle className="h-4 w-4" />
                  <span>Possible Diseases (কী কী রোগ হতে পারে)</span>
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  List conditions that could develop without timely precautions.
                </p>
              </div>
              <button
                type="button"
                disabled={diseaseFields.length >= 12}
                onClick={() => appendDisease({ value: "" })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-amber-500 disabled:opacity-45 cursor-pointer"
              >
                <FiPlus className="h-3.5 w-3.5" />
                <span>Add Disease</span>
              </button>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {diseaseFields.map((field, index) => {
                const itemError = errors.possibleDiseases?.[index]?.value;
                return (
                  <div key={field.id}>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={`Disease ${index + 1} (e.g., Dengue Fever)`}
                        {...register(`possibleDiseases.${index}.value`)}
                        className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                      />
                      {diseaseFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeDisease(index)}
                          aria-label={`Remove disease ${index + 1}`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-surface text-red-500 transition-colors hover:bg-red-500/10 cursor-pointer"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    {itemError && (
                      <p className="mt-1 text-xs font-medium text-red-500">
                        {itemError.message}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {errors.possibleDiseases?.message && (
              <p className="mt-2 text-xs font-medium text-red-500">
                {errors.possibleDiseases.message}
              </p>
            )}
          </div>

          {/* Section 4: Dynamic Prevention & Remedies */}
          <div className="rounded-2xl border border-secondary/25 bg-secondary-soft/35 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-secondary">
                  <FiCheckCircle className="h-4 w-4" />
                  <span>Prevention & Remedies (প্রতিকার ও সতর্কতা)</span>
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Add clear, safe protective actions and home/medical steps.
                </p>
              </div>
              <button
                type="button"
                disabled={remedyFields.length >= 12}
                onClick={() => appendRemedy({ value: "" })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-secondary disabled:opacity-45 cursor-pointer"
              >
                <FiPlus className="h-3.5 w-3.5" />
                <span>Add Remedy Step</span>
              </button>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {remedyFields.map((field, index) => {
                const itemError = errors.remedies?.[index]?.value;
                return (
                  <div key={field.id}>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary/15 text-xs font-bold text-secondary">
                        {index + 1}
                      </span>
                      <input
                        type="text"
                        placeholder={`Prevention step ${index + 1} (e.g., Drink oral saline & consult a physician)`}
                        {...register(`remedies.${index}.value`)}
                        className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                      />
                      {remedyFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRemedy(index)}
                          aria-label={`Remove remedy ${index + 1}`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-surface text-red-500 transition-colors hover:bg-red-500/10 cursor-pointer"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    {itemError && (
                      <p className="mt-1 pl-9 text-xs font-medium text-red-500">
                        {itemError.message}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {errors.remedies?.message && (
              <p className="mt-2 text-xs font-medium text-red-500">
                {errors.remedies.message}
              </p>
            )}
          </div>

          {/* Submit Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/dashboard/doctor/posts"
              className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {isUploadingImage ? (
                <span>Uploading Image to ImgBB...</span>
              ) : isSubmitting ? (
                <span>
                  {isEditing ? "Saving Changes..." : "Publishing Post..."}
                </span>
              ) : (
                <span>
                  {isEditing ? "Save Changes" : "Publish Precaution Post"}
                </span>
              )}
            </button>
          </div>
        </form>

        {/* Right Column: Live Card Preview & Writing Tips */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="sticky top-24 space-y-5">
            <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs">
              <div className="flex items-center justify-between border-b border-border bg-surface-muted/60 px-5 py-3">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Live Public Card Preview
                </p>
                <span className="rounded-full bg-secondary-soft px-2.5 py-0.5 text-[11px] font-bold text-secondary">
                  Approved
                </span>
              </div>

              <HealthPostImage
                src={activePreviewImage}
                alt={watchedValues?.title || "Health post preview"}
                className="h-48 w-full object-cover"
                containerClassName="relative h-48 overflow-hidden bg-primary-soft/50"
                badge={
                  <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    {watchedValues?.category || HEALTH_POST_CATEGORIES[0]}
                  </span>
                }
              />

              <div className="space-y-4 p-5">
                <h3 className="text-lg font-bold leading-snug text-foreground">
                  {watchedValues?.title?.trim() ||
                    "Your precautionary post title will appear here"}
                </h3>

                <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {watchedValues?.description?.trim() ||
                    "Start typing your precautionary description to preview how patients will read your alert."}
                </p>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Possible Diseases ({previewDiseases.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {previewDiseases.length > 0 ? (
                      previewDiseases.slice(0, 4).map((d, i) => (
                        <span
                          key={`${d}-${i}`}
                          className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300"
                        >
                          {d}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Add at least 1 possible disease
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-secondary/20 bg-secondary-soft/40 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                    Remedies Included ({previewRemedies.length})
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-foreground">
                    {previewRemedies.length > 0 ? (
                      previewRemedies.slice(0, 3).map((r, i) => (
                        <li key={`${r}-${i}`} className="flex items-start gap-1.5">
                          <FiCheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" />
                          <span className="line-clamp-1">{r}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-muted-foreground">
                        Add prevention tips & remedies
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 text-xs leading-relaxed text-muted-foreground">
              <p className="font-bold text-foreground">Quick Tips</p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li>
                  Selected photos upload directly to <strong>ImgBB</strong> when
                  you click publish.
                </li>
                <li>
                  New posts immediately appear on the public{" "}
                  <strong>Health Alerts</strong> page with{" "}
                  <strong>approved</strong> status.
                </li>
                <li>
                  If an admin rejects a post, their message appears inside{" "}
                  <strong>My Health Posts</strong> so you can revise it.
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
