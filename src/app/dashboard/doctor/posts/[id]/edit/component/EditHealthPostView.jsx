"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FiAlertCircle, FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import { fetchMyHealthPostById } from "@/service/healthPostService";
import DoctorHealthPostForm from "../../../component/DoctorHealthPostForm";

// Loads a single doctor-owned post and renders the shared RHF+Zod form in edit mode
export default function EditHealthPostView({ postId }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchMyHealthPostById(postId);
      setPost(data?.post || null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not load this post for editing."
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
        const data = await fetchMyHealthPostById(postId);
        if (!active) return;
        setPost(data?.post || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Could not load this post for editing."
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
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-28 animate-pulse rounded-3xl border border-border bg-surface-muted" />
        <div className="h-96 animate-pulse rounded-3xl border border-border bg-surface-muted" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <FiAlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-bold text-foreground">
          Unable to Open Post Editor
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {error || "This post was not found."}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={loadPost}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <FiRefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
          <Link
            href="/dashboard/doctor/posts"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span>Back to My Posts</span>
          </Link>
        </div>
      </div>
    );
  }

  return <DoctorHealthPostForm initialPost={post} />;
}
