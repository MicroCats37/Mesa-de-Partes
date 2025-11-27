// src/hooks/useApiCreate.ts

import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { ZodType } from "zod";
import { AxiosError, AxiosRequestConfig } from "axios";
import api from "@/lib/api/config";
import { buildPayload } from "@/lib/api-helper/payloadBuilder";

interface UseApiCreateProps<TData, TVariables> {
  url: string; // Siempre estática para POST de creación
  schema?: ZodType<TData>;
  options?: Omit<
    UseMutationOptions<TData, AxiosError, TVariables>,
    "mutationFn"
  >;
}

export function useApiCreate<TData = unknown, TVariables = unknown>({
  url,
  schema,
  options,
}: UseApiCreateProps<TData, TVariables>) {
  return useMutation<TData, AxiosError, TVariables>({
    mutationFn: async (variables) => {
      const payload = buildPayload(variables, "POST");
      // 🚨 INICIO DE LA CORRECCIÓN 🚨
      const config: AxiosRequestConfig = {};

      // 1. Detectar si estamos enviando archivos
      if (payload instanceof FormData) {
        // 2. Establecer el Content-Type a undefined.
        // Esto anula cualquier header application/json global y fuerza al
        // navegador a generar el header multipart/form-data correcto.
        config.headers = {
          ...config.headers, // Mantener otros headers si existen
          "Content-Type": "multipart/form-data",
        };
      }
      // 🚨 FIN DE LA CORRECCIÓN 🚨

      // 3. Ejecutar la petición POST con la configuración condicional
      // Esto es la línea 27, ahora con la configuración correcta.
      const { data } = await api.post(url, payload, config);

      if (schema) {
        return schema.parse(data);
      }
      return data as TData;
    },
    ...options,
  });
}
