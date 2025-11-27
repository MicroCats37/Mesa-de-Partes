import { useQuery, UseQueryOptions, QueryKey } from "@tanstack/react-query";
import { z, ZodType } from "zod"; // <--- 1. Importamos ZodType
import { AxiosError } from "axios";
import api from "@/lib/api/config";

interface UseApiQueryProps<T> {
  queryKey: QueryKey;
  url: string | null;
  schema: ZodType<T>; // <--- 2. Usamos ZodType<T> aquí
  params?: Record<string, unknown>;
  queryOptions?: Omit<UseQueryOptions<T, AxiosError>, "queryKey" | "queryFn">;
}

export function useApiQuery<T>({
  queryKey,
  url,
  schema,
  params,
  queryOptions,
}: UseApiQueryProps<T>) {
  // Lógica: Si url es null o enabled es false, no fetch.
  const isEnabled = !!url && queryOptions?.enabled !== false;

  // Agregamos params a la key automáticamente
  const finalQueryKey = params
    ? [...(Array.isArray(queryKey) ? queryKey : [queryKey]), params]
    : queryKey;

  return useQuery<T, AxiosError>({
    queryKey: finalQueryKey,
    queryFn: async () => {
      if (!url) throw new Error("URL is required");

      const { data } = await api.get(url, { params });
      console.log(data);
      return schema.parse(data);
    },
    enabled: isEnabled,
    ...queryOptions,
  });
}
