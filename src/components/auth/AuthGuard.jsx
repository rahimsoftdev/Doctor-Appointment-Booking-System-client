"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROLE_DASHBOARD_MAP, getDashboardPath } from "@/lib/auth";

// Protects dashboard routes: requires valid session and optional matching role
export default function AuthGuard({ allowedRoles, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthLoading } = useAuth();

  const isRoleAllowed =
    !allowedRoles || (user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!isRoleAllowed) {
      const targetPath = ROLE_DASHBOARD_MAP[user.role]
        ? getDashboardPath(user.role)
        : "/";
      router.replace(targetPath === pathname ? "/" : targetPath);
    }
  }, [isAuthLoading, user, isRoleAllowed, pathname, router]);

  if (isAuthLoading || !user || !isRoleAllowed) {
    return (
      <section className="py-16">
        <div className="app-container">
          <div
            role="status"
            aria-live="polite"
            className="mx-auto flex min-h-[320px] max-w-3xl flex-col items-center justify-center rounded-3xl border border-border bg-surface p-8 text-center shadow-sm"
          >
            <div className="h-9 w-9 animate-spin rounded-full border-3 border-primary border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-muted-foreground">
              Loading...
            </p>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
