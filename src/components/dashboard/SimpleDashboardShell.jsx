"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiLogOut, FiShield, FiUser } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/lib/auth";

// Simple shared dashboard view customized per role
export default function SimpleDashboardShell({
  title,
  subtitle,
  highlights = [],
  primaryAction,
}) {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
    router.refresh();
  };

  return (
    <section className="section-gap">
      <div className="app-container">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Header card */}
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                  <FiShield className="h-3.5 w-3.5" />
                  <span>{ROLE_LABELS[user?.role] || "User"} Dashboard</span>
                </span>
                <h1 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
                  {subtitle}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:items-end">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-red-500/50 hover:text-red-500 cursor-pointer"
                >
                  <FiLogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            {/* Signed-in account summary */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-border bg-background px-4 py-3.5 text-sm sm:justify-start">
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User profile photo"}
                  width={40}
                  height={40}
                  unoptimized
                  className="h-10 w-10 rounded-full border border-border object-cover"
                />
              ) : (
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary-soft text-secondary">
                  <FiUser className="h-4 w-4" />
                </span>
              )}
              <div className="text-center sm:text-left">
                <p className="font-semibold text-foreground">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Simple role overview cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                <p className="mt-2 text-lg font-bold text-foreground">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.note}
                </p>
              </div>
            ))}
          </div>

          {/* Footer actions */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row">
            <p className="text-center text-sm text-muted-foreground sm:text-left">
              You are viewing the secure{" "}
              <span className="font-semibold text-foreground">
                {ROLE_LABELS[user?.role]}
              </span>{" "}
              workspace.
            </p>
            {primaryAction && (
              <Link
                href={primaryAction.href}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <span>{primaryAction.label}</span>
                <FiArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
