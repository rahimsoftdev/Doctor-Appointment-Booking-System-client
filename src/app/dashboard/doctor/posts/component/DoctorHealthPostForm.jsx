"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiPlus,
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
  category: z.enum(HEALTH_POST_CATEGORIES, {
    error: "Please select a category.",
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
          .min(2, "Enter at least 2 characters.")
          .max(100, "Cannot exceed 100 characters."),
      })
    )
    .min(1, "Add at least 1 possible disease.")
    .max(12, "Maximum 12 items allowed."),
  remedies: z
    .array(
      z.object({
        value: z
          .string()
          .trim()
          .min(3, "Enter at least 3 characters.")
          .max(250, "Cannot exceed 250 characters."),
      })
    )
    .min(1, "Add at least 1 prevention or remedy.")
    .max(12, "Maximum 12 items allowed."),
});

function buildDefaultValues(initialPost) {
  if (!initialPost) {
    return {
      title: "",
      category: HEALTH_POST_CATEGORIES[0],
      description: "",
      possibleDiseases: [{ value: "" }],
      remedies: [{ value: "" }],
    };
  }

  return {
    title: initialPost.title || "",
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

// Clean single-column React Hook Form + Zod form with ImgBB image upload
export default function DoctorHealthPostForm({ initialPost = null }) {
  const router = useRouter();
  const isEditing = Boolean(initialPost);
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState(
    initialPost?.image || ""
  );
  const [imageError, setImageError] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    control,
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
    setSubmitError("");

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Image size must be 5MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setLocalPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setLocalPreviewUrl("");
    setExistingImageUrl("");
    setImageError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values) => {
    setSubmitError("");
    setImageError("");

    try {
      let imageUrl = existingImageUrl;

      if (selectedFile) {
        setIsUploadingImage(true);
        try {
          imageUrl = await uploadImageToImgbb(selectedFile);
          setExistingImageUrl(imageUrl);
          setSelectedFile(null);
        } finally {
          setIsUploadingImage(false);
        }
      }

      const payload = {
        title: values.title.trim(),
        image: imageUrl || "",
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
          "Failed to save post. Please try again."
      );
    }
  };

  const previewUrl = localPreviewUrl || existingImageUrl;
  const isBusy = isSubmitting || isUploadingImage;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Link
          href="/dashboard/doctor/posts"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <FiArrowLeft className="h-4 w-4" />
          <span>Back to My Posts</span>
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
          {isEditing ? "Edit Health Post" : "Create Health Post"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Share a precautionary post with possible diseases and remedies.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-7"
      >
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-sm text-red-600 dark:text-red-300"
          >
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Cover Image (ImgBB) */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-foreground">
            Cover Image{" "}
            <span className="text-xs font-normal text-muted-foreground">
              (Optional)
            </span>
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          {previewUrl ? (
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="relative">
                <HealthPostImage
                  src={previewUrl}
                  alt="Cover preview"
                  className="h-48 w-full object-cover"
                  containerClassName="relative h-48 overflow-hidden bg-surface-muted"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  aria-label="Remove image"
                  className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/75 text-white hover:bg-red-600 cursor-pointer"
                >
                  <FiX className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2 text-xs">
                <span className="truncate text-muted-foreground">
                  {selectedFile ? selectedFile.name : "Uploaded image"}
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-semibold text-primary hover:underline cursor-pointer"
                >
                  Change Image
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-4 py-7 text-center transition-colors hover:border-primary cursor-pointer"
            >
              <FiUploadCloud className="h-7 w-7 text-primary" />
              <span className="mt-2 text-sm font-semibold text-foreground">
                Upload image
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                JPG, PNG, or WebP (max 5MB)
              </span>
            </button>
          )}

          {imageError && (
            <p className="mt-1.5 text-xs text-red-500">{imageError}</p>
          )}
        </div>

        {/* Title & Category */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="post-title"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Title
            </label>
            <input
              id="post-title"
              type="text"
              placeholder="e.g., Dengue Fever Early Warning & Safety"
              {...register("title")}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="post-category"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Category
            </label>
            <select
              id="post-category"
              {...register("category")}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            >
              {HEALTH_POST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-500">
                {errors.category.message}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="post-description"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Description
          </label>
          <textarea
            id="post-description"
            rows={4}
            placeholder="Write precautionary advice and early symptoms..."
            {...register("description")}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-500">
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Possible Diseases */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-foreground">
              Possible Diseases (কী কী রোগ হতে পারে)
            </label>
            <button
              type="button"
              disabled={diseaseFields.length >= 12}
              onClick={() => appendDisease({ value: "" })}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-45 cursor-pointer"
            >
              <FiPlus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-2">
            {diseaseFields.map((field, index) => {
              const itemError = errors.possibleDiseases?.[index]?.value;
              return (
                <div key={field.id}>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Disease ${index + 1}`}
                      {...register(`possibleDiseases.${index}.value`)}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                    />
                    {diseaseFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDisease(index)}
                        aria-label={`Remove disease ${index + 1}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-red-500 hover:border-red-500/40 hover:bg-red-500/10 cursor-pointer"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {itemError && (
                    <p className="mt-1 text-xs text-red-500">
                      {itemError.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Prevention & Remedies */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-foreground">
              Prevention & Remedies (প্রতিকার)
            </label>
            <button
              type="button"
              disabled={remedyFields.length >= 12}
              onClick={() => appendRemedy({ value: "" })}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-45 cursor-pointer"
            >
              <FiPlus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-2">
            {remedyFields.map((field, index) => {
              const itemError = errors.remedies?.[index]?.value;
              return (
                <div key={field.id}>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Remedy step ${index + 1}`}
                      {...register(`remedies.${index}.value`)}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                    />
                    {remedyFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRemedy(index)}
                        aria-label={`Remove remedy ${index + 1}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-red-500 hover:border-red-500/40 hover:bg-red-500/10 cursor-pointer"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {itemError && (
                    <p className="mt-1 text-xs text-red-500">
                      {itemError.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/doctor/posts"
            className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
          >
            {isUploadingImage
              ? "Uploading image..."
              : isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Publish Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
