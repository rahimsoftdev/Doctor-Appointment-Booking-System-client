"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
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
    return <DashboardSkeleton withShell={!allowedRoles} />;
  }

  return children;
}
