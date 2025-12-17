// src/hooks/useApiCreate.ts (Refactorizado)
import { type UseMutationOptions, useMutation } from "@tanstack/react-query";
import type { AxiosError, AxiosRequestConfig } from "axios";
import type { ZodType } from "zod";
import api from "@/lib/api/config";
import { handleApiError } from "@/lib/api/error-handler";
import { buildPayload } from "@/lib/api-helper/payloadBuilder";

// Importamos el helper

interface UseApiCreateProps<TData, TVariables> {
  url: string;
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
      try {
        const payload = buildPayload(variables, "POST"); //
        const config: AxiosRequestConfig = {};

        if (payload instanceof FormData) {
          config.headers = {
            ...config.headers,
            "Content-Type": "multipart/form-data",
          }; //
        }

        const { data } = await api.post(url, payload, config); // //
        return schema ? schema.parse(data) : (data as TData); //
      } catch (error) {
        // Transformamos el error antes de que llegue a TanStack Query
        const cleanMessage = handleApiError(error);
        throw new Error(cleanMessage);
      }
    },
    ...options,
  });
}
