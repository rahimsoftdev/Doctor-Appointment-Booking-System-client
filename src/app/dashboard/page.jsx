"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath } from "@/lib/auth";

function DashboardRedirect() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, router]);

  return (
    <section className="py-16">
      <div className="app-container">
        <div className="mx-auto flex min-h-[280px] max-w-3xl flex-col items-center justify-center rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-primary border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-muted-foreground">
            Redirecting to your dashboard...
          </p>
        </div>
      </div>
    </section>
  );
}

// Root /dashboard route forwards each authenticated role to its own dashboard
export default function DashboardIndexPage() {
  return (
    <AuthGuard>
      <DashboardRedirect />
    </AuthGuard>
  );
}
