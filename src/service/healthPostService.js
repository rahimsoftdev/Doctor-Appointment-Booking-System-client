import apiClient from "@/lib/api";

function cleanQueryParams(params = {}) {
  const clean = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      clean[key] = value;
    }
  });
  return clean;
}

// GET /api/v1/health-posts — Public approved precautionary posts
export async function fetchPublicHealthPosts(params = {}) {
  const response = await apiClient.get("/api/v1/health-posts", {
    params: cleanQueryParams(params),
  });
  return response.data;
}

// GET /api/v1/health-posts/:id — Public single approved post details
export async function fetchPublicHealthPostById(postId) {
  const response = await apiClient.get(`/api/v1/health-posts/${postId}`);
  return response.data;
}

// GET /api/v1/health-posts/my — Authenticated doctor's own posts
export async function fetchMyHealthPosts(params = {}) {
  const response = await apiClient.get("/api/v1/health-posts/my", {
    params: cleanQueryParams(params),
  });
  return response.data;
}

// GET /api/v1/health-posts/my/:id — Authenticated doctor's single own post
export async function fetchMyHealthPostById(postId) {
  const response = await apiClient.get(`/api/v1/health-posts/my/${postId}`);
  return response.data;
}

// POST /api/v1/health-posts — Doctor publishes a precautionary post (approved immediately)
export async function createHealthPost(payload) {
  const response = await apiClient.post("/api/v1/health-posts", payload);
  return response.data;
}

// PUT /api/v1/health-posts/:id — Doctor updates own precautionary post
export async function updateHealthPost(postId, payload) {
  const response = await apiClient.put(`/api/v1/health-posts/${postId}`, payload);
  return response.data;
}

// DELETE /api/v1/health-posts/:id — Doctor deletes own precautionary post
export async function deleteHealthPost(postId) {
  const response = await apiClient.delete(`/api/v1/health-posts/${postId}`);
  return response.data;
}

// GET /api/v1/health-posts/admin — Admin fetches all posts for moderation
export async function fetchAdminHealthPosts(params = {}) {
  const response = await apiClient.get("/api/v1/health-posts/admin", {
    params: cleanQueryParams(params),
  });
  return response.data;
}

// PATCH /api/v1/health-posts/:id/status — Admin approves or rejects a post with optional message
export async function updateHealthPostModerationStatus(postId, payload) {
  const response = await apiClient.patch(
    `/api/v1/health-posts/${postId}/status`,
    payload
  );
  return response.data;
}
