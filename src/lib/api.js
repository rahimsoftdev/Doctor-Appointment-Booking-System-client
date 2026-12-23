import axios from "axios";

// Shared Axios instance; ready to point to Express backend via env later
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "",
  headers: {
    "Content-Type": "application/json",
  },
});

// Fetch all doctors from temporary public JSON (will switch to /api/doctors later)
export async function fetchDoctors() {
  const response = await apiClient.get("/data/doctors.json");
  return response.data;
}

// Fetch a single doctor record by ID
export async function fetchDoctorById(id) {
  const doctors = await fetchDoctors();
  return doctors.find((doc) => doc.id === id) || null;
}

export default apiClient;
