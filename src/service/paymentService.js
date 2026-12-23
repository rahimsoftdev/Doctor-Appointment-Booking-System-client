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
