"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  FiCheckCircle,
  FiChevronDown,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
  FiUser,
  FiUserCheck,
} from "react-icons/fi";
import { loginAccount, syncGoogleJwtToken } from "@/lib/api";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath, getSafeRedirectTarget } from "@/lib/auth";

const DEMO_ACCOUNTS = [
  {
    role: "doctor",
    label: "As a Doctor",
    email: "doctor123@gmail.com",
    password: "doctor123",
    icon: FiUserCheck,
  },
  {
    role: "admin",
    label: "As Admin",
    email: "admin123@gmail.com",
    password: "admin123",
    icon: FiShield,
  },
  {
    role: "patient",
    label: "As a Patient",
    email: "patient123@gmail.com",
    password: "patient123",
    icon: FiUser,
  },
];

// Simple split Login page: image on left (desktop only), clean form on right
export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthLoading, setUser } = useAuth();
  const redirectTarget = searchParams.get("redirect");
  const isGoogleSuccess = searchParams.get("google") === "success";
  const oauthError = searchParams.get("error");
  const oauthErrorDesc = searchParams.get("error_description");

  const [showPassword, setShowPassword] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState("");
  const [serverError, setServerError] = useState(() =>
    oauthError
      ? `Google sign-in failed (${oauthErrorDesc || oauthError}). Please try again.`
      : ""
  );
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Redirect already-authenticated users directly to their role dashboard
  useEffect(() => {
    if (isGoogleSuccess || isAuthLoading || !user) return;
    router.replace(getDashboardPath(user.role));
  }, [isGoogleSuccess, isAuthLoading, user, router]);

  // Sync Better Auth Google session into our httpOnly JWT cookie after OAuth redirect
  useEffect(() => {
    if (!isGoogleSuccess) return;

    let active = true;

    async function completeGoogleSignIn() {
      try {
        const data = await syncGoogleJwtToken();
        if (!active) return;
        const loggedInUser = data?.user || null;
        if (loggedInUser) {
          setUser(loggedInUser);
        }
        setSuccessMessage("Login successful! Redirecting...");
        router.replace(
          getSafeRedirectTarget(redirectTarget, loggedInUser?.role)
        );
        router.refresh();
      } catch (err) {
        if (!active) return;
        setServerError(
          err?.response?.data?.message ||
            "Could not complete Google login. Please try again."
        );
      }
    }

    completeGoogleSignIn();

    return () => {
      active = false;
    };
  }, [isGoogleSuccess, redirectTarget, router, setUser]);

  // Shared login handler used by both regular form submission and Demo Login
  const performCredentialsLogin = async (email, password) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const data = await loginAccount({
        email: email.trim(),
        password,
      });

      const loggedInUser = data?.user || null;
      if (loggedInUser) {
        setUser(loggedInUser);
      }

      setSuccessMessage("Login successful! Redirecting...");
      router.replace(
        getSafeRedirectTarget(redirectTarget, loggedInUser?.role)
      );
      router.refresh();
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    }
  };

  // Handle Email & Password login submission
  const onSubmit = async (values) => {
    await performCredentialsLogin(values.email, values.password);
  };

  // Handle 1-click Demo Login for Doctor, Admin, or Patient
  const handleDemoLogin = async (account) => {
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
    setDemoLoadingRole(account.role);
    try {
      await performCredentialsLogin(account.email, account.password);
    } finally {
      setDemoLoadingRole("");
    }
  };

  if (
    (!isGoogleSuccess && (isAuthLoading || user)) ||
    (isGoogleSuccess && !serverError)
  ) {
    return (
      <div className="mx-auto flex min-h-[420px] max-w-5xl flex-col items-center justify-center rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        <p className="mt-4 text-sm font-medium text-muted-foreground">
          {isGoogleSuccess
            ? "Completing Google sign-in..."
            : user
              ? "Redirecting to your dashboard..."
              : "Checking authentication..."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left image: hidden on mobile/tablet, visible on laptop+ */}
        <div className="relative hidden min-h-[480px] overflow-hidden bg-gradient-to-b from-primary-soft/60 to-surface-muted lg:col-span-5 lg:block">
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
              Manage Your Appointments Securely
            </p>
          </div>
        </div>

        {/* Right simple form */}
        <div className="p-6 sm:p-8 lg:col-span-7">
          <div className="text-center lg:text-left">
            <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
              Welcome Back
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in to your MediCare account
            </p>
          </div>

          {redirectTarget && (
            <div className="mt-4 rounded-xl border border-primary/30 bg-primary-soft px-3.5 py-2.5 text-xs font-medium text-primary">
              Please login to continue.
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-4"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Email Address
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-email"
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

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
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
              disabled={isSubmitting}
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? "Signing in..." : "Login"}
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

          {/* Demo Login toggle + 3 role quick-login options */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowDemoMenu((prev) => !prev)}
              disabled={isSubmitting || Boolean(demoLoadingRole)}
              aria-expanded={showDemoMenu}
              className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-muted/70 px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <FiUserCheck className="h-4 w-4 text-secondary" />
                <span>Demo Login</span>
              </span>
              <FiChevronDown
                className={`h-4 w-4 transition-transform ${
                  showDemoMenu ? "rotate-180" : ""
                }`}
              />
            </button>

            {showDemoMenu && (
              <div className="mt-2.5 grid grid-cols-1 gap-2 rounded-2xl border border-border bg-background p-2.5 sm:grid-cols-3">
                {DEMO_ACCOUNTS.map((account) => {
                  const Icon = account.icon;
                  const isLoadingThis = demoLoadingRole === account.role;
                  return (
                    <button
                      key={account.role}
                      type="button"
                      disabled={isSubmitting || Boolean(demoLoadingRole)}
                      onClick={() => handleDemoLogin(account)}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-center transition-colors hover:border-primary hover:bg-primary-soft/50 hover:text-primary disabled:opacity-60 cursor-pointer"
                    >
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="text-xs font-bold text-foreground">
                        {isLoadingThis ? "Signing in..." : account.label}
                      </span>
                      <span className="max-w-full truncate text-[10px] text-muted-foreground">
                        {account.email}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href={
                redirectTarget
                  ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                  : "/register"
              }
              className="font-semibold text-primary hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
