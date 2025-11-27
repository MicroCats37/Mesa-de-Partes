// src/services/expedientes.ts

import { useApiQuery } from "@/hooks/useApiQuery";
// 🚨 Nuevos hooks especializados para mutaciones:
import { useApiCreate } from "@/hooks/useApiCreate"; // POST (URL estática)
import { useApiUpdate } from "@/hooks/useApiUpdate"; // PUT/PATCH (URL dinámica)
import { useApiDelete } from "@/hooks/useApiDelete"; // DELETE (URL dinámica)

import { useQueryClient, QueryKey } from "@tanstack/react-query";
// Ya no necesitamos 'useMutation' ni 'AxiosError' si los hooks genéricos los manejan

import {
  Expediente,
  ExpedienteFormData,
  ExpedienteSchema,
  ExpedienteListResponse,
  ExpedienteListResponseSchema,
} from "@/validations/expedientes";
import z from "zod";

export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export const buildUrlWithParams = (
  baseUrl: string,
  params: PaginationParams = {},
) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      search.append(key, String(value));
    }
  });

  return search.toString() ? `${baseUrl}?${search.toString()}` : baseUrl;
};

// --- Esquema y tipo para respuesta paginada ---
const ExpedientePaginatedResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(ExpedienteSchema),
});

type ExpedientePaginatedResponse = z.infer<
  typeof ExpedientePaginatedResponseSchema
>;

// --- Clave de Caché ---
export const EXPEDIENTES_QUERY_KEY: QueryKey = ["expedientes"];

// Tipos auxiliares: Ya no es necesario exportarlos si solo se usan en los hooks,
// pero los mantendremos para claridad.
// type UpdateExpedienteVariables = { id: number; data: ExpedienteFormData };
// 💡 El tipo UpdateExpedienteVariables ahora se define internamente en useApiUpdate

// Función auxiliar para invalidar las listas después de una mutación
export const invalidateExpedientesList = (
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  queryClient.invalidateQueries({ queryKey: EXPEDIENTES_QUERY_KEY });
};

// =================================================================
// I. QUERIES (GET - USANDO useApiQuery)
// =================================================================

/**
 * Hook para obtener la lista completa de expedientes. (GET /api/expedientes/)
 */
export const useFetchExpedientes = (params: PaginationParams = {}) => {
  // useApiQuery se encarga del fetch, cacheo y validación Zod.
  const url = buildUrlWithParams("/api/expedientes/", params);

  return useApiQuery<ExpedienteListResponse>({
    queryKey: [...EXPEDIENTES_QUERY_KEY, "all", params],
    url,
    schema: ExpedienteListResponseSchema,
    queryOptions: {
      staleTime: Infinity,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

/**
 * Hook para obtener expedientes con paginación (GET /api/expedientes/)
 */
export const useFetchExpedientesPaginated = (params?: PaginationParams) => {
  return useApiQuery<ExpedientePaginatedResponse>({
    queryKey: [
      ...EXPEDIENTES_QUERY_KEY,
      "paginated",
      params?.offset ?? 0,
      params?.limit ?? 10,
    ],
    url: buildUrlWithParams("/api/expedientes/", params),
    schema: ExpedientePaginatedResponseSchema,
    queryOptions: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  });
};

export const useFetchExpedientesForId = (id: string) => {
  // useApiQuery se encarga del fetch, cacheo y validación Zod.
  const url = `/api/expedientes/${id}`;

  return useApiQuery<Expediente>({
    queryKey: [...EXPEDIENTES_QUERY_KEY, id],
    url,
    schema: ExpedienteSchema,
    queryOptions: {
      staleTime: Infinity,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

/**
 * Hook para obtener la lista de expedientes creados por el usuario. (GET /api/expedientes/creadas/)
 */
export const useFetchExpedientesCreados = (params: PaginationParams = {}) => {
  // useApiQuery se encarga del fetch, cacheo y validación Zod.
  const url = buildUrlWithParams("/api/expedientes/creadas/", params);

  return useApiQuery<ExpedienteListResponse>({
    queryKey: [...EXPEDIENTES_QUERY_KEY, "creadas", params],
    url,
    schema: ExpedienteListResponseSchema,
    queryOptions: {
      staleTime: Infinity, // 5 min
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

/**
 * Hook para obtener expedientes creados por el usuario con paginación
 */
export const useFetchExpedientesCreadosPaginated = (
  params?: PaginationParams,
) => {
  return useApiQuery<ExpedientePaginatedResponse>({
    queryKey: [
      ...EXPEDIENTES_QUERY_KEY,
      "creadas",
      params?.offset ?? 0,
      params?.limit ?? 10,
    ],
    url: buildUrlWithParams("/api/expedientes/creadas/", params),
    schema: ExpedientePaginatedResponseSchema,
    queryOptions: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  });
};

export const useFetchExpedientesCreadosSinSolicitud = (
  params: PaginationParams = {},
) => {
  // useApiQuery se encarga del fetch, cacheo y validación Zod.
  const url = buildUrlWithParams(
    "api/expedientes/creadas-sin-solicitud",
    params,
  );

  return useApiQuery<ExpedienteListResponse>({
    queryKey: [...EXPEDIENTES_QUERY_KEY, "creadas-sin-solicitud", params],
    url,
    schema: ExpedienteListResponseSchema,
    queryOptions: {
      staleTime: 1000, // 5 min
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

/**
 * Hook para obtener expedientes creados sin solicitud con paginación
 */
export const useFetchExpedientesCreadosSinSolicitudPaginated = (
  params?: PaginationParams,
) => {
  return useApiQuery<ExpedientePaginatedResponse>({
    queryKey: [
      ...EXPEDIENTES_QUERY_KEY,
      "creadas-sin-solicitud",
      params?.offset ?? 0,
      params?.limit ?? 10,
    ],
    url: buildUrlWithParams("/api/expedientes/creadas-sin-solicitud/", params),
    schema: ExpedientePaginatedResponseSchema,
    queryOptions: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  });
};

// =================================================================
// II. MUTATIONS (POST/PUT/DELETE - USANDO HOOKS ESPECIALIZADOS)
// =================================================================

/**
 * Hook para CREAR (POST) un nuevo expediente.
 * 💡 Usa useApiCreate.
 */
export const useCreateExpediente = () => {
  const queryClient = useQueryClient();

  // useApiCreate se encarga del POST, buildPayload, y validación Zod de respuesta.
  return useApiCreate<Expediente, ExpedienteFormData>({
    url: "/api/expedientes/", // URL estática
    schema: ExpedienteSchema, // Esquema para validar la respuesta del servidor

    options: {
      onSuccess: () => {
        invalidateExpedientesList(queryClient);
      },
    },
  });
};

/**
 * Hook para ACTUALIZAR (PUT) un expediente existente.
 * 💡 Usa useApiUpdate.
 */
export const useUpdateExpediente = () => {
  const queryClient = useQueryClient();

  // useApiUpdate se encarga de construir la URL dinámica, buildPayload, y Zod.
  return useApiUpdate<Expediente, ExpedienteFormData>({
    baseUrl: "/api/expedientes", // Solo la URL base
    method: "PATCH", // Especificamos el método HTTP
    schema: ExpedienteSchema,

    options: {
      onSuccess: (data, variables) => {
        invalidateExpedientesList(queryClient);
        // Invalidación de la query específica por ID
        queryClient.invalidateQueries({
          queryKey: ["expediente", variables.id],
        });
      },
    },
  });
};

/**
 * Hook para ELIMINAR (DELETE) un expediente por ID.
 * 💡 Usa useApiDelete.
 */
export const useDeleteExpediente = () => {
  const queryClient = useQueryClient();

  // useApiDelete se encarga de la URL dinámica y la petición DELETE.
  return useApiDelete<void>({
    baseUrl: "/api/expedientes", // Solo la URL base
    options: {
      onSuccess: () => {
        invalidateExpedientesList(queryClient);
      },
    },
  });
};
