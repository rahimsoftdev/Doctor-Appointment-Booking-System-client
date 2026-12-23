"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowLeft,
  FiCalendar,
  FiCheckCircle,
  FiRefreshCw,
  FiShield,
  FiUser,
} from "react-icons/fi";
import HealthPostImage from "@/components/healthPosts/HealthPostImage";
import { fetchPublicHealthPostById } from "@/service/healthPostService";

function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Public detail page showing full description, possible diseases, remedies & author doctor link
export default function HealthPostDetailView({ postId }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchPublicHealthPostById(postId);
      setPost(data?.post || null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Health alert post could not be found or is unavailable."
      );
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchPublicHealthPostById(postId);
        if (!active) return;
        setPost(data?.post || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Health alert post could not be found or is unavailable."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, [postId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="h-6 w-40 animate-pulse rounded-lg bg-surface-muted" />
        <div className="h-72 animate-pulse rounded-3xl border border-border bg-surface-muted" />
        <div className="h-60 animate-pulse rounded-3xl border border-border bg-surface-muted" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <FiAlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-bold text-foreground">
          Post Not Available
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {error || "This health alert post does not exist or was unpublished."}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={loadPost}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
          <Link
            href="/health-tips"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span>Back to Health Alerts</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/health-tips"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <FiArrowLeft className="h-4 w-4" />
        <span>Back to All Health Alerts</span>
      </Link>

      {/* Main Article Card */}
      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
        <HealthPostImage
          src={post.image}
          alt={post.title}
          className="h-64 w-full object-cover sm:h-80 lg:h-96"
          containerClassName="relative overflow-hidden bg-primary-soft/50"
          badge={
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/75 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              <FiShield className="h-3.5 w-3.5" />
              <span>{post.category}</span>
            </span>
          }
        />

        <div className="space-y-6 p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/25 bg-secondary-soft px-3 py-1 font-semibold text-secondary">
                <FiCheckCircle className="h-3.5 w-3.5" />
                <span>Doctor Verified Advisory</span>
              </span>
              {post.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <FiCalendar className="h-3.5 w-3.5" />
                  <span>Published {formatDate(post.createdAt)}</span>
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold leading-snug text-foreground sm:text-3xl">
              {post.title}
            </h1>
          </div>

          {/* Precautionary overview */}
          <div className="rounded-2xl border border-border bg-background p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Precautionary Overview
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
              {post.description}
            </p>
          </div>

          {/* Diseases & Prevention Two-Column Grid */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Possible Diseases */}
            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                <FiAlertTriangle className="h-5 w-5 shrink-0" />
                <h2 className="text-base font-bold">
                  Possible Diseases & Risks
                </h2>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Conditions that may develop if early precautions are ignored:
              </p>
              <ul className="mt-3.5 space-y-2">
                {(post.possibleDiseases || []).map((disease) => (
                  <li
                    key={disease}
                    className="flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-surface px-3.5 py-2.5 text-sm font-medium text-foreground"
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                    <span>{disease}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Prevention & Remedies */}
            <div className="rounded-2xl border border-secondary/25 bg-secondary-soft/40 p-5">
              <div className="flex items-center gap-2 text-secondary">
                <FiCheckCircle className="h-5 w-5 shrink-0" />
                <h2 className="text-base font-bold">
                  Prevention & Remedies
                </h2>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Recommended doctor-guided protective steps and care:
              </p>
              <ul className="mt-3.5 space-y-2">
                {(post.remedies || []).map((remedy) => (
                  <li
                    key={remedy}
                    className="flex items-start gap-2.5 rounded-xl border border-secondary/20 bg-surface px-3.5 py-2.5 text-sm text-foreground"
                  >
                    <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <span>{remedy}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Author Doctor Card & Direct Booking CTA */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/20 bg-primary-soft/40 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <FiUser className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Authored By
                </p>
                <p className="text-base font-bold text-foreground">
                  {post.doctorName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {post.doctorSpecialization || "Verified Specialist"}
                </p>
              </div>
            </div>

            {post.doctorId && (
              <Link
                href={`/doctors/${post.doctorId}`}
                className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Book Consultation with {post.doctorName}
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
