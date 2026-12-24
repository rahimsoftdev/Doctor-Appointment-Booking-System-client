// Dashboard-shaped skeleton loader supporting both full-shell (sidebar + main) and inner-content modes
export function DashboardContentSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="mx-auto max-w-6xl space-y-6"
    >
      {/* Greeting / Header Banner Skeleton */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface p-6 shadow-xs lg:flex-row lg:items-center">
        <div className="space-y-2.5">
          <div className="h-3.5 w-32 animate-pulse rounded-full bg-primary-soft" />
          <div className="h-8 w-56 animate-pulse rounded-xl bg-surface-muted sm:w-72" />
          <div className="h-4 w-64 animate-pulse rounded-lg bg-surface-muted sm:w-96" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-10 w-32 animate-pulse rounded-xl bg-primary-soft" />
          <div className="h-10 w-28 animate-pulse rounded-xl bg-surface-muted" />
        </div>
      </div>

      {/* 4 Stat Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 animate-pulse rounded bg-surface-muted" />
              <div className="h-9 w-9 animate-pulse rounded-xl bg-primary-soft/80" />
            </div>
            <div className="mt-4 h-8 w-20 animate-pulse rounded-lg bg-surface-muted" />
            <div className="mt-2 h-3 w-32 animate-pulse rounded bg-surface-muted" />
          </div>
        ))}
      </div>

      {/* Charts Row Skeleton (7-col Trend Chart + 5-col Donut Chart) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Area / Bar Chart Skeleton */}
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-48 animate-pulse rounded-lg bg-surface-muted" />
              <div className="h-3.5 w-64 animate-pulse rounded bg-surface-muted" />
            </div>
            <div className="hidden gap-3 sm:flex">
              <div className="h-3.5 w-16 animate-pulse rounded-full bg-surface-muted" />
              <div className="h-3.5 w-20 animate-pulse rounded-full bg-surface-muted" />
            </div>
          </div>

          <div className="mt-6 flex h-60 items-end gap-3 rounded-2xl border border-border/60 bg-background/60 px-5 pb-5 pt-8">
            {[45, 70, 52, 85, 64, 92, 58, 76].map((heightPct, idx) => (
              <div
                key={idx}
                className="flex-1 animate-pulse rounded-t-xl bg-primary-soft/75"
                style={{ height: `${heightPct}%` }}
              />
            ))}
          </div>
        </div>

        {/* Donut Chart Skeleton */}
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs lg:col-span-5">
          <div className="space-y-2">
            <div className="h-5 w-44 animate-pulse rounded-lg bg-surface-muted" />
            <div className="h-3.5 w-52 animate-pulse rounded bg-surface-muted" />
          </div>

          <div className="my-6 flex items-center justify-center">
            <div className="flex h-40 w-40 animate-pulse items-center justify-center rounded-full border-16 border-surface-muted bg-surface">
              <div className="h-16 w-16 rounded-full bg-background" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-9 animate-pulse rounded-xl border border-border bg-background"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Recent Table / Activity Skeleton */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-5 w-44 animate-pulse rounded-lg bg-surface-muted" />
            <div className="h-3.5 w-56 animate-pulse rounded bg-surface-muted" />
          </div>
          <div className="h-4 w-16 animate-pulse rounded bg-primary-soft" />
        </div>

        <div className="mt-5 divide-y divide-border">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-surface-muted" />
                <div className="space-y-2">
                  <div className="h-4 w-40 animate-pulse rounded bg-surface-muted sm:w-52" />
                  <div className="h-3 w-32 animate-pulse rounded bg-surface-muted sm:w-44" />
                </div>
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-secondary-soft" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardSkeleton({ withShell = true }) {
  if (!withShell) {
    return <DashboardContentSkeleton />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      {/* Mobile Top Navbar Skeleton */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 animate-pulse rounded-xl bg-primary-soft" />
          <div className="h-5 w-24 animate-pulse rounded-lg bg-surface-muted" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-10 w-10 animate-pulse rounded-lg bg-surface-muted" />
        </div>
      </header>

      {/* Desktop Collapsible Sidebar Skeleton */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface">
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 animate-pulse rounded-xl bg-primary-soft" />
            <div className="h-5 w-24 animate-pulse rounded-lg bg-surface-muted" />
          </div>
          <div className="h-8 w-8 animate-pulse rounded-lg bg-surface-muted" />
        </div>

        <div className="flex-1 space-y-2 px-3 py-4">
          <div className="mb-4 h-6 w-28 animate-pulse rounded-full bg-primary-soft" />
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5"
            >
              <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-surface-muted" />
              <div className="h-4 flex-1 animate-pulse rounded bg-surface-muted" />
            </div>
          ))}
        </div>

        <div className="space-y-2.5 border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-background p-2.5">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-secondary-soft" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-24 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-32 animate-pulse rounded bg-surface-muted" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-9 flex-1 animate-pulse rounded-xl bg-surface-muted" />
            <div className="h-9 flex-1 animate-pulse rounded-xl bg-surface-muted" />
          </div>
        </div>
      </aside>

      {/* Main Content Area Skeleton */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <DashboardContentSkeleton />
      </main>
    </div>
  );
}
