import { FaStethoscope } from "react-icons/fa";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading MediCare"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-background text-foreground"
    >
      {/* Top navigation bar placeholder matching PublicLayout height */}
      <header className="border-b border-border bg-surface/95">
        <div className="app-container flex h-16 items-center justify-between gap-4 sm:h-18">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <FaStethoscope className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              Medi<span className="text-primary">Care</span>
            </span>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="h-4 w-14 animate-pulse rounded-md bg-surface-muted" />
            <div className="h-4 w-20 animate-pulse rounded-md bg-surface-muted" />
            <div className="h-4 w-20 animate-pulse rounded-md bg-surface-muted" />
            <div className="h-4 w-14 animate-pulse rounded-md bg-surface-muted" />
          </div>

          <div className="flex items-center gap-2">
            <div className="h-9 w-9 animate-pulse rounded-lg bg-surface-muted" />
            <div className="hidden h-9 w-20 animate-pulse rounded-lg bg-primary-soft sm:block" />
          </div>
        </div>
      </header>

      {/* Main centered clinical loading experience */}
      <main className="relative flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
        {/* Soft background clinical glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-soft/50 blur-3xl sm:h-96 sm:w-96"
        />

        <div className="app-container relative z-10 flex flex-col items-center">
          {/* Primary loader card */}
          <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-7 text-center shadow-sm sm:p-9">
            {/* Animated medical spinner & emblem */}
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full bg-primary/15"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-spin rounded-full border-2 border-border border-t-primary border-r-secondary"
              />
              <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-xs">
                <FaStethoscope className="h-6 w-6" />
              </span>
            </div>

            <h1 className="mt-6 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Preparing <span className="text-primary">MediCare</span>
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Loading verified specialists, live appointment slots, and your
              care workspace...
            </p>

            {/* Pulse indicator steps */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                <span>Verified Doctors</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-secondary" />
                <span>Live Slots</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                <span>Secure Booking</span>
              </span>
            </div>
          </div>

          {/* Subtle responsive preview skeletons */}
          <div className="mt-6 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-surface/80 p-4 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-primary-soft/75" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-3/4 animate-pulse rounded bg-surface-muted" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-surface-muted" />
                  </div>
                </div>
                <div className="mt-4 h-2.5 w-full animate-pulse rounded bg-surface-muted" />
                <div className="mt-2 h-2.5 w-4/5 animate-pulse rounded bg-surface-muted" />
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Subtle footer bar */}
      <footer className="border-t border-border bg-surface-muted/40">
        <div className="app-container flex flex-col items-center justify-between gap-2 py-4 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <span>MediCare — Doctor Appointment Booking System</span>
          <span>Please wait a moment...</span>
        </div>
      </footer>
    </div>
  );
}
