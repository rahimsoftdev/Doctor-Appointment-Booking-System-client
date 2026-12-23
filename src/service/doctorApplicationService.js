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

// GET /api/v1/doctor-applications — Admin list with optional status filter & pagination
export async function fetchDoctorApplications({
  status = "",
  page = 1,
  limit = 20,
} = {}) {
  const params = { page, limit };
  if (status) {
    params.status = status;
  }

  const response = await apiClient.get("/api/v1/doctor-applications", {
    params,
  });
  return response.data;
}

// PATCH /api/v1/doctor-applications/:id/approve — Admin approves application
export async function approveDoctorApplication(applicationId) {
  const response = await apiClient.patch(
    `/api/v1/doctor-applications/${applicationId}/approve`
  );
  return response.data;
}

// PATCH /api/v1/doctor-applications/:id/reject — Admin rejects application
export async function rejectDoctorApplication(
  applicationId,
  rejectionReason = ""
) {
  const response = await apiClient.patch(
    `/api/v1/doctor-applications/${applicationId}/reject`,
    { rejectionReason }
  );
  return response.data;
}
