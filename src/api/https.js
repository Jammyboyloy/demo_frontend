import { useAuthStore } from "@/stores/auth";
import axios from "axios";
const api = axios.create({
  baseURL: "http://localhost:3000",
});

api.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config;
});

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       const auth = useAuthStore();
//       auth.logout();

//       if (typeof window !== "undefined" && window.location.pathname !== "/login") {
//         window.location.assign("/login");
//       }
//     }

//     return Promise.reject(error);
//   },
// );

export default api;
