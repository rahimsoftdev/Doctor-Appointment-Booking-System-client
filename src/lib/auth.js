// Role-based dashboard paths and safe redirect helpers

export const ROLE_DASHBOARD_MAP = {
  patient: "/dashboard/patient",
  doctor: "/dashboard/doctor",
  admin: "/dashboard/admin",
};

export const ROLE_LABELS = {
  patient: "Patient",
  doctor: "Doctor",
  admin: "Admin",
};

// Return the dashboard route for a given user role
export function getDashboardPath(role) {
  return ROLE_DASHBOARD_MAP[role] || "/dashboard/patient";
}

// Validate redirect target and prevent routing into another role's dashboard
export function getSafeRedirectTarget(redirectTarget, role) {
  const roleDashboard = getDashboardPath(role);

  if (
    typeof redirectTarget !== "string" ||
    !redirectTarget.startsWith("/") ||
    redirectTarget.startsWith("//")
  ) {
    return roleDashboard;
  }

  // If redirect points to a specific role dashboard, allow only matching role paths
  if (redirectTarget.startsWith("/dashboard")) {
    if (
      redirectTarget === roleDashboard ||
      redirectTarget.startsWith(`${roleDashboard}/`)
    ) {
      return redirectTarget;
    }
    return roleDashboard;
  }

  return redirectTarget;
}
