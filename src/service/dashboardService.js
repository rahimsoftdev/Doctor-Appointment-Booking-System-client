import apiClient from "@/lib/api";

// GET /api/v1/dashboard/admin — Admin real-time metrics and charts
export async function fetchAdminDashboardOverview() {
  const response = await apiClient.get("/api/v1/dashboard/admin");
  return response.data;
}

// GET /api/v1/dashboard/doctor — Doctor real-time metrics and charts
export async function fetchDoctorDashboardOverview() {
  const response = await apiClient.get("/api/v1/dashboard/doctor");
  return response.data;
}

// GET /api/v1/dashboard/patient — Patient real-time metrics and charts
export async function fetchPatientDashboardOverview() {
  const response = await apiClient.get("/api/v1/dashboard/patient");
  return response.data;
}
