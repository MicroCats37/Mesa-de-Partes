import { type UseMutationOptions, useMutation } from "@tanstack/react-query";
import { AxiosError, type AxiosRequestConfig } from "axios";
import type { ZodType } from "zod";
import api from "@/lib/api/config"; // Tu instancia de Axios configurada

// ==========================================
// 1. MANEJADOR DE ERRORES (HELPER)
// ==========================================
export function handleApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    const errorData = error.response?.data;

    // 1. Errores de "detail" (ej: 401 Unauthorized, 403 Forbidden)
    if (errorData?.detail) {
      return errorData.detail;
    }

    // 2. Errores de validación de DRF (ej: { "field": ["error"] })
    // Recorre el objeto y extrae todos los mensajes de error en un string plano
    if (typeof errorData === "object" && errorData !== null) {
      const messages = Object.values(errorData)
        .flat()
        .filter((msg): msg is string => typeof msg === "string");

      if (messages.length > 0) {
        return messages.join(" | ");
      }
    }

    // 3. Errores estándar de Axios (Network Error, Timeout)
    return error.message || "Error en la petición";
  }

  // 4. Errores genéricos de JS
  return error instanceof Error ? error.message : "Error desconocido";
}

// ==========================================
// 2. HOOK DE CREACIÓN (POST)
// ==========================================
interface UseApiCreateProps<TData, TPayload> {
  url: string;
  schema?: ZodType<TData>; // Opcional: para validar la respuesta
  options?: Omit<UseMutationOptions<TData, AxiosError, TPayload>, "mutationFn">;
}

export function useApiCreate<TData = unknown, TPayload = unknown>({
  url,
  schema,
  options,
}: UseApiCreateProps<TData, TPayload>) {
  return useMutation<TData, AxiosError, TPayload>({
    mutationFn: async (variables) => {
      try {
        // Detectamos si es FormData para cambiar el header automáticamente
        const isFormData = variables instanceof FormData;

        const config: AxiosRequestConfig = {
          headers: {
            // Axios maneja el boundary del FormData automáticamente si quitas el Content-Type,
            // pero explícitamente podemos setearlo así si es necesario.
            "Content-Type": isFormData
              ? "multipart/form-data"
              : "application/json",
          },
        };

        const { data } = await api.post(url, variables, config);

        // Si pasaste un schema, parseamos la respuesta para asegurar tipos
        return schema ? schema.parse(data) : (data as TData);
      } catch (error) {
        // Lanzamos un error limpio capturado por tu helper
        throw new Error(handleApiError(error));
      }
    },
    ...options,
  });
}

// ==========================================
// 3. HOOK DE ACTUALIZACIÓN (PUT / PATCH)
// ==========================================
type UpdateVariables<TPayload> = {
  id: number | string;
  data: TPayload;
};

interface UseApiUpdateProps<TData, TPayload> {
  baseUrl: string; // La URL base (ej: /api/colegiados) sin el ID
  method?: "PUT" | "PATCH"; // Por defecto PATCH
  schema?: ZodType<TData>;
  options?: Omit<
    UseMutationOptions<TData, AxiosError, UpdateVariables<TPayload>>,
    "mutationFn"
  >;
}

export function useApiUpdate<TData = unknown, TPayload = unknown>({
  baseUrl,
  schema,
  method = "PATCH",
  options,
}: UseApiUpdateProps<TData, TPayload>) {
  return useMutation<TData, AxiosError, UpdateVariables<TPayload>>({
    mutationFn: async ({ id, data: payload }) => {
      try {
        const isFormData = payload instanceof FormData;

        const config: AxiosRequestConfig = {
          headers: {
            "Content-Type": isFormData
              ? "multipart/form-data"
              : "application/json",
          },
        };

        // Construimos la URL: baseUrl + id + slash final (Django lo requiere usualmente)
        // Ejemplo: /api/colegiados/15/
        const finalUrl = `${baseUrl}/${id}/`;

        const { data } = await api.request({
          url: finalUrl,
          method: method,
          data: payload,
          headers: config.headers,
        });

        return schema ? schema.parse(data) : (data as TData);
      } catch (error) {
        throw new Error(handleApiError(error));
      }
    },
    ...options,
  });
}
