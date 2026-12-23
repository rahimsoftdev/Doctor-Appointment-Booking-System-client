import apiClient from "@/lib/api";

// GET /api/v1/doctors/me — Fetch authenticated doctor's profile & schedule
export async function fetchMyDoctorProfile() {
  const response = await apiClient.get("/api/v1/doctors/me");
  return response.data;
}

// PUT /api/v1/doctors/me — Update authenticated doctor's schedule & profile
export async function updateMyDoctorSchedule(payload) {
  const response = await apiClient.put("/api/v1/doctors/me", payload);
  return response.data;
}
