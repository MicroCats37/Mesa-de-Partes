// src/hooks/useApiUpdate.ts

import { buildPayload } from "@/lib/api-helper/payloadBuilder";
import api from "@/lib/api/config";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { AxiosError, AxiosRequestConfig } from "axios";
import { ZodType } from "zod";

// Tipos auxiliares que el hook recibirá para cualquier recurso
type UpdateVariables<TData> = { id: number | string; data: TData };

export function useApiUpdate<TData = unknown, TPayload = unknown>({
  baseUrl,
  schema,
  method = "PUT",
  options,
}: {
  baseUrl: string;
  schema?: ZodType<TData>;
  method?: "PUT" | "PATCH";
  options?: Omit<
    UseMutationOptions<TData, AxiosError, UpdateVariables<TPayload>>,
    "mutationFn"
  >;
}) {
  return useMutation<TData, AxiosError, UpdateVariables<TPayload>>({
    mutationFn: async ({ id, data }) => {
      console.log("Datos recibidos:", data);
      console.log("ID:", id);

      const payload = buildPayload(data, method);

      const config: AxiosRequestConfig = {};

      if (payload instanceof FormData) {
        config.headers = {
          ...config.headers,
          "Content-Type": "multipart/form-data",
        };
      }

      const { data: responseData } = await api.request({
        url: `${baseUrl}/${id}/`,
        method: method,
        data: payload,
        headers: config.headers, // ✅ Asegurar que los headers se envíen
      });

      if (schema) {
        return schema.parse(responseData);
      }
      return responseData as TData;
    },
    ...options,
  });
}
