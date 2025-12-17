// src/lib/api.ts
import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { deleteCookie, getCookie, setCookie } from "cookies-next";

// Nombres de tus cookies
const COOKIE_ACCESS = "jwt-token";
const COOKIE_REFRESH = "jwt-refresh-token";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

// --- REQUEST INTERCEPTOR ---
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 1. Leer token de las cookies
    const token = getCookie(COOKIE_ACCESS);
    // 2. Inyectar Token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 3. Content-Type Dinámico (Requisito que pediste)
    // Si NO viene definido en la llamada, usamos application/json.
    // Si la llamada trae (ej: multipart/form-data), se respeta ese.
    if (!config.headers["Content-Type"]) {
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

    // Si es error 401 y no hemos reintentado aún
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // 1. Obtener refresh token de cookie
      const refreshToken = getCookie(COOKIE_REFRESH);

      if (!refreshToken) {
        handleLogout();
        return Promise.reject(error);
      }

      try {
        // 2. Llamar al endpoint de refresh
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/token/refresh/`,
          { refresh: refreshToken },
        );

        // Asumiendo que el backend devuelve { access: "nuevo_token" }
        const newAccessToken = (data as { access: string }).access;

        // 3. Actualizar la cookie del access token
        setCookie(COOKIE_ACCESS, newAccessToken);

        // 4. Actualizar el header de la petición original y reintentar
        if (originalRequest.headers) {
          originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        }

        // Reintentamos la petición con la instancia de 'api'
        return api(originalRequest);
      } catch (refreshError) {
        // Si falla el refresh, cerramos sesión
        handleLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Helper para limpiar cookies
function handleLogout() {
  deleteCookie(COOKIE_ACCESS);
  deleteCookie(COOKIE_REFRESH);
  // Opcional: Redirigir al login
  // window.location.href = '/login';
}

export default api;
