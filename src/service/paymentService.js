import apiClient from "@/lib/api";

// POST /api/v1/payments/checkout-session — Create Stripe Checkout URL for an available slot
export async function createCheckoutSession(payload) {
  const response = await apiClient.post(
    "/api/v1/payments/checkout-session",
    payload
  );
  return response.data;
}

// POST /api/v1/payments/verify-session — Verify Stripe payment and save appointment in DB
export async function verifyCheckoutSession(sessionId) {
  const response = await apiClient.post("/api/v1/payments/verify-session", {
    sessionId,
  });
  return response.data;
}

// GET /api/v1/payments — Admin list of all payments with search, status filter & pagination
export async function fetchAllPayments({
  search = "",
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = { page, limit };
  if (search) params.search = search;
  if (status) params.status = status;

  const response = await apiClient.get("/api/v1/payments", { params });
  return response.data;
}
