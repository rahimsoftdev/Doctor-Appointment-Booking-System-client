import apiClient from "@/lib/api";

// POST /api/v1/doctor-applications — Submit a new Become a Doctor application
export async function submitDoctorApplication(payload) {
  const response = await apiClient.post("/api/v1/doctor-applications", payload);
  return response.data;
}

// GET /api/v1/doctor-applications/me — Fetch current user's latest application
export async function fetchMyDoctorApplication() {
  const response = await apiClient.get("/api/v1/doctor-applications/me");
  return response.data;
}
