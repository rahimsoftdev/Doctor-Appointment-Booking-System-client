"use client";

import { useState } from "react";
import { FaGoogle } from "react-icons/fa";
import { startGoogleSignIn } from "@/lib/api";

// Shared Google OAuth button used on both Login and Register pages
export default function GoogleAuthButton({ redirectTarget, onError }) {
  const [loading, setLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setLoading(true);
    if (onError) onError("");

    try {
      const origin = window.location.origin;
      const nextParam = redirectTarget
        ? `&redirect=${encodeURIComponent(redirectTarget)}`
        : "";
      const callbackURL = `${origin}/login?google=success${nextParam}`;

      const data = await startGoogleSignIn(callbackURL);
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      if (onError) onError("Unable to start Google sign-in. Please try again.");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Google sign-in is currently unavailable. Please try again.";
      if (onError) onError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleAuth}
      disabled={loading}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft/50 hover:text-primary disabled:opacity-60 cursor-pointer"
    >
      <FaGoogle className="h-4 w-4 text-primary" />
      <span>{loading ? "Redirecting to Google..." : "Continue with Google"}</span>
    </button>
  );
}
