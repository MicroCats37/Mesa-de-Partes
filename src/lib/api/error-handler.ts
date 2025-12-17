// src/lib/api-helper/handle-api-error.ts
import { AxiosError } from "axios";

export function handleApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    const errorData = error.response?.data;

    // 1. Errores de "detail" (ej: 401 Unauthorized, 403 Forbidden)
    if (errorData?.detail) {
      return errorData.detail;
    }

    // 2. Errores de validación de DRF (ej: { "field": ["error"] })
    if (typeof errorData === "object" && errorData !== null) {
      const messages = Object.values(errorData)
        .flat()
        .filter((msg): msg is string => typeof msg === "string");

      if (messages.length > 0) {
        return messages.join(" | ");
      }
    }

    // 3. Errores estándar de Axios
    return error.message || "Error en la petición";
  }

  // 4. Errores genéricos
  return error instanceof Error ? error.message : "Error desconocido";
}
