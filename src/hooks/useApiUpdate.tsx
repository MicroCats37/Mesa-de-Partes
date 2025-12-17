// src/hooks/useApiUpdate.ts

import { type UseMutationOptions, useMutation } from "@tanstack/react-query";
import type { AxiosError, AxiosRequestConfig } from "axios";
import type { ZodType } from "zod";
import api from "@/lib/api/config";
import { handleApiError } from "@/lib/api/error-handler";
import { buildPayload } from "@/lib/api-helper/payloadBuilder";

type UpdateVariables<TPayload> = { id: number | string; data: TPayload };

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
      try {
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
          headers: config.headers,
        });

        return schema ? schema.parse(responseData) : (responseData as TData);
      } catch (error) {
        // Captura errores de validación de Django (DRF)
        throw new Error(handleApiError(error));
      }
    },
    ...options,
  });
}
