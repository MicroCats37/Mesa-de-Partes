import type { LoginUserData } from "@/schemas/auth";

// Nombres de cookies IGUALES a tu utils.ts original para mantener compatibilidad
const ACCESS_TOKEN_NAME = "jwt-token";
const REFRESH_TOKEN_NAME = "jwt-refresh-token";
const USER_COOKIE_NAME = "user-login";

// ------------------------------------------------------------------
// 1. SETEAR COOKIES (Equivalente a setAuthCookie pero para el navegador)
// ------------------------------------------------------------------
export function setClientAuthCookies(
  accessToken: string,
  refreshToken: string,
  userLogin: LoginUserData,
) {
  // Configuración base: path=/ para que sea visible en toda la web
  // Nota: Desde JS no se puede poner HttpOnly, eso solo lo hace el servidor.

  // Access Token (5 minutos según tu utils.ts)
  document.cookie = `${ACCESS_TOKEN_NAME}=${accessToken}; path=/; max-age=${60 * 60 * 5}; SameSite=Lax`;

  // Refresh Token (1 semana según tu utils.ts)
  document.cookie = `${REFRESH_TOKEN_NAME}=${refreshToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

  // User Data (1 semana)
  document.cookie = `${USER_COOKIE_NAME}=${JSON.stringify(userLogin)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

// ------------------------------------------------------------------
// 2. BORRAR COOKIES (Equivalente a deleteAllAuthCookies)
// ------------------------------------------------------------------
export function removeClientAuthCookies() {
  // Para borrar, seteamos max-age=0
  document.cookie = `${ACCESS_TOKEN_NAME}=; path=/; max-age=0`;
  document.cookie = `${REFRESH_TOKEN_NAME}=; path=/; max-age=0`;
  document.cookie = `${USER_COOKIE_NAME}=; path=/; max-age=0`;
}

// ------------------------------------------------------------------
// 3. OBTENER TOKEN (Opcional, por si necesitas leerlo en componentes cliente)
// ------------------------------------------------------------------
export function getClientToken(): string | undefined {
  const match = document.cookie.match(
    new RegExp("(^| )" + ACCESS_TOKEN_NAME + "=([^;]+)"),
  );
  return match ? match[2] : undefined;
}
