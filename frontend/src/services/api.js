import axios from "axios";
import { getToken } from "../utils/authStorage";

// Origin backend. Diisi lewat env VITE_API_URL (mis. https://api-civitask.stei.my.id).
// Kalau kosong (dev lokal tanpa tunnel), otomatis pakai localhost:5000.
const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;