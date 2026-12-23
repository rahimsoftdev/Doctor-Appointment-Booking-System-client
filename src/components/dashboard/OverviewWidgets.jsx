"use client";

import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

const STATUS_BADGE_CLASSES = {
  Pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Paid: "border-primary/25 bg-primary-soft text-primary",
  Approved: "border-secondary/25 bg-secondary-soft text-secondary",
  Completed:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Cancelled:
    "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
};

const TONE_CLASSES = {
  primary: "bg-primary-soft text-primary",
  secondary: "bg-secondary-soft text-secondary",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
};

export function OverviewStatCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "primary",
}) {
  const iconStyle = TONE_CLASSES[tone] || TONE_CLASSES.primary;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all hover:border-primary/35">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        {Icon && (
          <span
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
        {value}
      </p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export function OverviewStatusBadge({ status }) {
  const classes =
    STATUS_BADGE_CLASSES[status] || "border-border bg-surface-muted text-foreground";
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes}`}
    >
      {status}
    </span>
  );
}

export function OverviewLoadingSkeleton({ cardCount = 4 }) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-border bg-surface-muted" />
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          cardCount >= 6 ? "xl:grid-cols-3" : "xl:grid-cols-4"
        }`}
      >
        {Array.from({ length: cardCount }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 animate-pulse rounded-2xl border border-border bg-surface-muted"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-7" />
        <div className="h-80 animate-pulse rounded-3xl border border-border bg-surface-muted lg:col-span-5" />
      </div>
    </div>
  );
}

export function OverviewErrorCard({ message, onRetry }) {
  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-red-500/20 bg-red-500/5 p-8 text-center">
      <FiAlertCircle className="mx-auto h-10 w-10 text-red-500" />
      <h2 className="mt-3 text-lg font-bold text-foreground">
        Unable to Load Dashboard Overview
      </h2>
      <p className="mt-1.5 text-sm text-muted-foreground">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer"
      >
        <FiRefreshCw className="h-4 w-4" />
        <span>Retry</span>
      </button>
    </div>
  );
}
