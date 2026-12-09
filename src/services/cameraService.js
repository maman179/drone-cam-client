import { apiRequest } from "./api";

// AMBIL SEMUA GROUP
export async function getGroups() {
  return apiRequest("/api/groups");
}

// AMBIL SEMUA KAMERA
export async function getCameras() {
  return apiRequest("/api/cameras");
}

// AMBIL DETAIL KAMERA
export async function getCamera(id) {
  return apiRequest(`/api/cameras/${id}`);
}

// KAMERA BERDASARKAN USER LOGIN
export async function getMyCameras() {
  return apiRequest("/api/my-cameras");
}
