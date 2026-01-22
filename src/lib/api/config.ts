import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { deleteCookie, getCookie, setCookie } from "cookies-next";

const COOKIE_ACCESS = "jwt-token";
const COOKIE_REFRESH = "jwt-refresh-token";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

// --- REQUEST INTERCEPTOR ---
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 1. Leer token
    const token = getCookie(COOKIE_ACCESS);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 2. LÓGICA DE CONTENT-TYPE INTELIGENTE (EL FIX)
    // Si la data es FormData, ELIMINAMOS el Content-Type.
    // Al dejarlo indefinido, Axios y el Navegador configurarán:
    // "multipart/form-data; boundary=----XXXX" automáticamente.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } 
    // Si no hay Content-Type definido y no es FormData, ponemos JSON por defecto
    else if (!config.headers["Content-Type"]) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// --- RESPONSE INTERCEPTOR (Refresh Token Logic) ---
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getCookie(COOKIE_REFRESH);

      if (!refreshToken) {
        handleLogout();
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/token/refresh/`,
          { refresh: refreshToken },
        );

        const newAccessToken = (data as { access: string }).access;
        setCookie(COOKIE_ACCESS, newAccessToken);

        if (originalRequest.headers) {
          originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        }

        return api(originalRequest);
      } catch (refreshError) {
        handleLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

function handleLogout() {
  deleteCookie(COOKIE_ACCESS);
  deleteCookie(COOKIE_REFRESH);
  if (typeof window !== "undefined") {
    window.location.href = "/auth/login";
  }
}

export default api;