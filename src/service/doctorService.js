import apiClient from "@/lib/api";

// GET /api/v1/doctors — Public doctor directory with server-side search, filter, sort, pagination
export async function fetchPublicDoctors(params = {}) {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      cleanParams[key] = value;
    }
  });

  const response = await apiClient.get("/api/v1/doctors", {
    params: cleanParams,
  });
  return response.data;
}

// GET /api/v1/doctors/:id — Public doctor details & optional date slot availability
export async function fetchPublicDoctorById(doctorId, date = "") {
  const params = date ? { date } : undefined;
  const response = await apiClient.get(`/api/v1/doctors/${doctorId}`, {
    params,
  });
  return response.data;
}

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
