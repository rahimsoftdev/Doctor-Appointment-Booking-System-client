import axios from "axios";

// Shared Axios instance: uses same-origin Next.js proxy in browser so httpOnly cookies stay first-party
const apiClient = axios.create({
  baseURL:
    typeof window !== "undefined"
      ? ""
      : process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Fetch all doctors from temporary public JSON (will switch to /api/doctors later)
export async function fetchDoctors() {
  const response = await axios.get("/data/doctors.json");
  return response.data;
}

// Fetch a single doctor record by ID
export async function fetchDoctorById(id) {
  const doctors = await fetchDoctors();
  return doctors.find((doc) => doc.id === id) || null;
}

// Auth API helpers connected to Express + Better Auth backend
export async function registerAccount(payload) {
  const response = await apiClient.post("/api/v1/auth/register", payload);
  return response.data;
}

export async function loginAccount(payload) {
  const response = await apiClient.post("/api/v1/auth/login", payload);
  return response.data;
}

export async function syncGoogleJwtToken() {
  const response = await apiClient.post("/api/v1/auth/sync-token");
  return response.data;
}

export async function startGoogleSignIn(callbackURL) {
  // Use same-origin /api/auth proxy so Better Auth sets cookies & redirect_uri on client origin
  const response = await axios.post(
    "/api/auth/sign-in/social",
    {
      provider: "google",
      callbackURL,
    },
    {
      withCredentials: true,
      headers: { "Content-Type": "application/json" },
    }
  );
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await apiClient.get("/api/v1/auth/me");
  return response.data;
}

export async function logoutAccount() {
  const response = await apiClient.post("/api/v1/auth/logout");
  return response.data;
}

// Upload selected profile image to ImgBB and return hosted image URL
export async function uploadImageToImgbb(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "ImgBB API key is missing. Add NEXT_PUBLIC_IMGBB_API_KEY in frontend/.env.local."
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await axios.post(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    formData
  );

  const uploadedUrl =
    response.data?.data?.display_url || response.data?.data?.url;
  if (!uploadedUrl) {
    throw new Error("ImgBB did not return an image URL. Please try again.");
  }

  return uploadedUrl;
}

export default apiClient;
