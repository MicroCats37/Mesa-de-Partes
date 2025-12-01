// src/lib/api/fetch-client.ts
"use server";

import {
  getAuthToken,
  getRefreshToken,
  setAuthCookie,
  deleteAllAuthCookies,
} from "./utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class FetchClient {
  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = await getRefreshToken();

      if (!refreshToken) {
        await deleteAllAuthCookies();
        return false;
      }

      console.log("🔄 Attempting token refresh...");

      const response = await fetch(`${API_URL}/api/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: refreshToken }),
        cache: "no-store",
      });

      if (!response.ok) {
        console.log("❌ Refresh failed with status:", response.status);
        await deleteAllAuthCookies();
        return false;
      }

      const data = await response.json();

      if (!data.access) {
        console.log("❌ No access token in refresh response");
        await deleteAllAuthCookies();
        return false;
      }

      await setAuthCookie(data.access, data.refresh, data.user);
      console.log("✅ Token refreshed successfully");
      return true;
    } catch (error) {
      console.log("❌ Refresh error:", error);
      await deleteAllAuthCookies();
      return false;
    }
  }

  async fetch(url: string, options: RequestInit = {}) {
    let token = await getAuthToken();

    if (!token) {
      console.log("❌ No token available");
      throw new Error("SESSION_EXPIRED");
    }

    const makeRequest = async (currentToken: string) => {
      console.log(`🌐 Making request to: ${API_URL}${url}`);
      return fetch(`${API_URL}${url}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${currentToken}`,
          "Content-Type": "application/json",
          ...options.headers,
        },
        cache: "no-store",
      });
    };

    // Primera llamada
    let response = await makeRequest(token);
    console.log("📡 Response status:", response.status);

    // Auto-refresh si es 401
    if (response.status === 401) {
      console.log("🔐 Token expired, attempting refresh...");
      const refreshSuccess = await this.refreshToken();

      if (refreshSuccess) {
        // Obtener nuevo token y reintentar
        token = await getAuthToken();
        if (!token) {
          console.log("❌ No token after refresh");
          throw new Error("SESSION_EXPIRED");
        }
        response = await makeRequest(token);
        console.log("📡 Retry response status:", response.status);
      } else {
        console.log("🔴 Refresh failed, session expired");
        throw new Error("SESSION_EXPIRED");
      }
    }

    // Si después del refresh sigue sin funcionar
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    return response;
  }

  async get<T>(url: string): Promise<T> {
    const response = await this.fetch(url);
    return response.json();
  }

  async post<T>(url: string, data: any): Promise<T> {
    const response = await this.fetch(url, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async put<T>(url: string, data: any): Promise<T> {
    const response = await this.fetch(url, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async delete(url: string): Promise<void> {
    await this.fetch(url, { method: "DELETE" });
  }
}

export const fetchClient = new FetchClient();
