"use server";

import { LoginResponseUserSchema, LoginUserData } from "@/schemas/auth";
import { cookies } from "next/headers";

// Cookies
export async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("jwt-token")?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("jwt-refresh-token")?.value;
}

export async function getUserCookie(): Promise<LoginUserData | undefined> {
  const cookieStore = await cookies();

  const raw = cookieStore.get("user-login")?.value;
  if (!raw) return undefined;

  try {
    // Parsear JSON
    const parsed = JSON.parse(raw);

    // Validar con Zod
    const data = LoginResponseUserSchema.parse(parsed);

    return data; // <-- 100% seguro y tipado
  } catch (err) {
    console.error("❌ Error parseando cookie 'user':", err);
    return undefined;
  }
}

export async function setAuthCookie(
  accessToken: string,
  refreshToken: string,
  userLogin: LoginUserData,
): Promise<void> {
  const cookieStore = await cookies();

  // Cookie para access token (corta duración)
  cookieStore.set("jwt-token", accessToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 5, // 5 minutos
    path: "/",
    sameSite: "lax",
  });

  // Cookie para refresh token (larga duración)
  cookieStore.set("jwt-refresh-token", refreshToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 1 semana
    path: "/",
    sameSite: "lax",
  });

  cookieStore.set("user-login", JSON.stringify(userLogin), {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 1 semana
    path: "/",
    sameSite: "lax",
  });
}

export async function setRefreshCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("jwt-refresh-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
    sameSite: "lax",
  });
}

export async function deleteAllAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("jwt-token");
  cookieStore.delete("jwt-refresh-token");
  cookieStore.delete("user-login");
}

// Refresh token automático
export async function refreshAuthToken(): Promise<boolean> {
  try {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      console.log("No refresh token available");
      return false;
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/token/refresh/`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: refreshToken }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error(`Refresh failed with status: ${response.status}`);
      await deleteAllAuthCookies();
      return false;
    }

    const data = await response.json();

    // ✅ Verificación más robusta
    if (!data.access) {
      console.error("Missing access token in refresh response");
      await deleteAllAuthCookies();
      return false;
    }

    // ✅ Usar datos que vienen del refresh (puede que no incluya user)
    await setAuthCookie(
      data.access,
      data.refresh || refreshToken, // Si no viene nuevo refresh, mantener el actual
      data.user || (await getUserCookie()), // Si no viene user, mantener el actual
    );

    console.log("Token refreshed successfully");
    return true;
  } catch (error) {
    console.error("Error refreshing token:", error);
    await deleteAllAuthCookies();
    return false;
  }
}

// Fetch con auto-refresh
// Fetch con auto-refresh MEJORADO
export async function authFetch(
  url: string,
  options: RequestInit & { contentType?: string } = {},
) {
  const { contentType = "application/json", ...restOptions } = options;

  let token = await getAuthToken();
  if (!token) throw new Error("SESSION_EXPIRED");

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const makeRequest = async (currentToken: string) => {
    // Normalizamos headers para que siempre sea Record<string,string>
    let headers: Record<string, string> = {
      Authorization: `Bearer ${currentToken}`,
    };

    if (restOptions.headers) {
      if (restOptions.headers instanceof Headers) {
        restOptions.headers.forEach((value, key) => {
          headers[key] = value;
        });
      } else if (Array.isArray(restOptions.headers)) {
        restOptions.headers.forEach(([key, value]) => {
          headers[key] = value;
        });
      } else {
        // Ya es Record<string,string>
        headers = { ...headers, ...restOptions.headers };
      }
    }

    // ⚠️ Solo aplicar Content-Type si el body NO es FormData o File
    if (
      restOptions.body &&
      !(restOptions.body instanceof FormData) &&
      !(restOptions.body instanceof File)
    ) {
      headers["Content-Type"] = contentType;
    }

    const config: RequestInit = {
      ...restOptions,
      headers,
      cache: "no-store",
    };

    return fetch(`${API_URL}${url}`, config);
  };

  let response = await makeRequest(token);

  // Refresh token en 401
  if (response.status === 401) {
    const refreshSuccess = await refreshAuthToken();
    if (refreshSuccess) {
      token = await getAuthToken();
      if (!token) throw new Error("SESSION_EXPIRED");
      response = await makeRequest(token);
    } else {
      await deleteAllAuthCookies();
      throw new Error("SESSION_EXPIRED");
    }
  }

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`HTTP ${response.status} for ${url}:`, errorText);
    throw new Error(`HTTP Error: ${response.status}`);
  }

  return response;
}
