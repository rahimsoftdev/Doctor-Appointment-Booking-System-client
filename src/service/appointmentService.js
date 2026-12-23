import apiClient from "@/lib/api";

// GET /api/v1/appointments/my — Patient's own appointments
export async function fetchMyAppointments({
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = { page, limit };
  if (status) params.status = status;

  const response = await apiClient.get("/api/v1/appointments/my", { params });
  return response.data;
}

// GET /api/v1/appointments/doctor — Doctor's own appointments
export async function fetchDoctorAppointments({
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = { page, limit };
  if (status) params.status = status;

  const response = await apiClient.get("/api/v1/appointments/doctor", {
    params,
  });
  return response.data;
}

// GET /api/v1/appointments — Admin list of all appointments
export async function fetchAllAppointments({
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = { page, limit };
  if (status) params.status = status;

  const response = await apiClient.get("/api/v1/appointments", { params });
  return response.data;
}

// PATCH /api/v1/appointments/:id/doctor-action — Doctor approve, complete, reschedule, or cancel
export async function performDoctorAppointmentAction(appointmentId, payload) {
  const response = await apiClient.patch(
    `/api/v1/appointments/${appointmentId}/doctor-action`,
    payload
  );
  return response.data;
}
