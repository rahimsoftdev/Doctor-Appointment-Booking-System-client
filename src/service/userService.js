import apiClient from "@/lib/api";

// GET /api/v1/users — Admin list with search, role, status filters & pagination
export async function fetchAllUsers({
  search = "",
  role = "",
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = { page, limit };
  if (search) params.search = search;
  if (role) params.role = role;
  if (status) params.status = status;

  const response = await apiClient.get("/api/v1/users", { params });
  return response.data;
}

// PATCH /api/v1/users/:id/role — Admin updates a user's role
export async function updateUserRole(userId, role) {
  const response = await apiClient.patch(`/api/v1/users/${userId}/role`, {
    role,
  });
  return response.data;
}

// PATCH /api/v1/users/:id/block — Admin blocks or unblocks a user
export async function updateUserBlockStatus(userId, isBlocked) {
  const response = await apiClient.patch(`/api/v1/users/${userId}/block`, {
    isBlocked,
  });
  return response.data;
}

// DELETE /api/v1/users/:id — Admin deletes a user account
export async function deleteUserAccount(userId) {
  const response = await apiClient.delete(`/api/v1/users/${userId}`);
  return response.data;
}

// PUT /api/v1/users/me — Authenticated user (admin/doctor/patient) updates own profile
export async function updateMyProfile(payload) {
  const response = await apiClient.put("/api/v1/users/me", payload);
  return response.data;
}
