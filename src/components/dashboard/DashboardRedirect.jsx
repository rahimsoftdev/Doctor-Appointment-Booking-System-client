"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath } from "@/lib/auth";

// Forwards authenticated users from /dashboard to their role-specific dashboard
export default function DashboardRedirect() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, router]);

  return <DashboardSkeleton withShell={false} />;
}
