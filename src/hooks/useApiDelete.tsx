// src/hooks/useApiDelete.ts

import api from "@/lib/api/config";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { AxiosError } from "axios";

export function useApiDelete<TData = void>({
  baseUrl, // e.g., '/api/expedientes'
  options,
}: {
  baseUrl: string;
  options?: Omit<
    UseMutationOptions<TData, AxiosError, number | string>,
    "mutationFn"
  >;
}) {
  // TData es típicamente 'void' o un mensaje de éxito.
  // TVariables es el ID (number o string).
  return useMutation<TData, AxiosError, number | string>({
    mutationFn: async (id) => {
      // Ejecuta la petición con la URL dinámica
      const { data } = await api.delete(`${baseUrl}/${id}/`);
      return data as TData;
    },
    ...options,
  });
}
