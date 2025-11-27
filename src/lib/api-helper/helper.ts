import { authFetch } from "../auth/utils";

export async function authFetchJson(url: string, options: RequestInit = {}) {
  const response = await authFetch(url, options);
  return await response.json();
}

function hasFile(obj: any): boolean {
  if (!obj) return false;
  return Object.values(obj).some((v) => v instanceof File);
}

export async function authFetchWithMethod(
  url: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  data?: any,
) {
  const options: RequestInit & { contentType?: string } = { method };

  if (data && (method === "POST" || method === "PUT")) {
    if (hasFile(data)) {
      // Si hay File, usamos FormData
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          // Si es File, lo ponemos tal cual, si no, lo convertimos a string
          formData.append(key, value instanceof File ? value : String(value));
        }
      });
      options.body = formData;
      // ⚠️ NO ponemos Content-Type, fetch lo asigna automáticamente a multipart/form-data
    } else {
      // JSON normal
      options.body = JSON.stringify(data);
      options.contentType = "application/json";
    }
  }

  const response = await authFetch(url, options);
  return method === "DELETE" ? null : await response.json();
}
