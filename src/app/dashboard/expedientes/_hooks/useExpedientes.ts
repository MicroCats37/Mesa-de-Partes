// src/app/dashboard/expedientes/_hooks/useExpedientes.ts
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useApiCreate } from "@/hooks/useApiCreate";
import { useApiDelete } from "@/hooks/useApiDelete";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useApiUpdate } from "@/hooks/useApiUpdate";

import {
  type Expediente,
  type ExpedienteFormData,
  ExpedienteSchema,
} from "@/validations/expedientes";

// --- ESQUEMAS Y TIPOS ---
export const EXPEDIENTES_QUERY_KEY = ["expedientes"] as const;

/** * TIPO FLEXIBLE PARA QUERY PARAMS (Copiado del patrón de Solicitudes)
 * Permite soportar búsqueda (?search=), filtros (?estado=) y paginación dinámicamente.
 */
export type ExpedienteQueryParams = Record<
  string,
  string | number | boolean | undefined
>;

const ExpedientePaginatedResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(ExpedienteSchema),
});

export type ExpedientePaginatedResponse = z.infer<
  typeof ExpedientePaginatedResponseSchema
>;

// --- HELPER DE INVALIDACIÓN ---
export const invalidateExpedientesList = (
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  queryClient.invalidateQueries({ queryKey: EXPEDIENTES_QUERY_KEY });
};

const useExpedienteInvalidator = () => {
  const queryClient = useQueryClient();
  return () => {
    invalidateExpedientesList(queryClient);
  };
};

// =================================================================
// I. HOOKS DE CONSULTA (QUERIES) - AHORA CON PARAMS FLEXIBLES
// =================================================================

/** Obtiene expedientes con filtros dinámicos (search, page, etc) */
export const useFetchExpedientes = (params?: ExpedienteQueryParams) => {
  // Detectamos si el usuario está buscando algo activamente
  const isSearching = !!params?.search;

  return useApiQuery({
    queryKey: [...EXPEDIENTES_QUERY_KEY, "list", params],
    url: "/api/expedientes/",
    params: params as Record<string, unknown> | undefined,
    schema: ExpedientePaginatedResponseSchema,
    queryOptions: {
      // ESTRATEGIA:
      // - Si está buscando: StaleTime corto (1 min) para asegurar datos frescos.
      // - Si es la lista general: StaleTime largo (5 min) para navegar rápido.
      staleTime: isSearching ? 1000 * 60 * 1 : 1000 * 60 * 5, 
      
      // Mantiene los resultados anteriores mientras carga los nuevos (evita parpadeos)
      placeholderData: (previousData) => previousData, 
      
      // Garbage Collection: Mantiene búsquedas antiguas en memoria por 10 min
      // por si el usuario borra y vuelve a escribir lo mismo.
      gcTime: 1000 * 60 * 10, 
    },
  });
};

/** Expedientes creados por el usuario con filtros */
export const useFetchExpedientesCreados = (params?: ExpedienteQueryParams) => {
  return useApiQuery({
    queryKey: [...EXPEDIENTES_QUERY_KEY, "creadas", params],
    url: "/api/expedientes/creadas/",
    params: params as Record<string, unknown> | undefined,
    schema: ExpedientePaginatedResponseSchema,
    queryOptions: { placeholderData: (previousData) => previousData },
  });
};

/** Expedientes sin solicitud vinculada con filtros */
export const useFetchExpedientesSinSolicitud = (
  params?: ExpedienteQueryParams,
) => {
  return useApiQuery({
    queryKey: [...EXPEDIENTES_QUERY_KEY, "sin-solicitud", params],
    url: "/api/expedientes/creadas-sin-solicitud/",
    params: params as Record<string, unknown> | undefined,
    schema: ExpedientePaginatedResponseSchema,
    queryOptions: { placeholderData: (previousData) => previousData },
  });
};

/** Obtiene un expediente por su ID */
export const useFetchExpedienteById = (id: string | number) => {
  return useApiQuery({
    queryKey: [...EXPEDIENTES_QUERY_KEY, "detail", id],
    url: `/api/expedientes/${id}/`,
    schema: ExpedienteSchema,
    queryOptions: {
      staleTime: 1000 * 60 * 30,
      enabled: !!id,
    },
  });
};

// =================================================================
// II. HOOKS DE ACCIÓN (MUTATIONS)
// =================================================================

export const useCreateExpediente = () => {
  const invalidate = useExpedienteInvalidator();
  return useApiCreate<Expediente, ExpedienteFormData | FormData>({
    url: "/api/expedientes/",
    schema: ExpedienteSchema,
    options: {
      onSuccess: () => {
        toast.success("Expediente creado correctamente");
        invalidate();
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useUpdateExpediente = () => {
  const queryClient = useQueryClient();
  const invalidate = useExpedienteInvalidator();

  return useApiUpdate<Expediente, FormData | ExpedienteFormData>({
    baseUrl: "/api/expedientes",
    method: "PATCH",
    schema: ExpedienteSchema,
    options: {
      onSuccess: (data, variables) => {
        toast.success("Expediente actualizado correctamente");
        invalidate();
        // Actualización optimista del cache de detalle
        queryClient.setQueryData(
          [...EXPEDIENTES_QUERY_KEY, "detail", (variables as any).id],
          data,
        );
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useDeleteExpediente = () => {
  const invalidate = useExpedienteInvalidator();
  return useApiDelete({
    baseUrl: "/api/expedientes",
    options: {
      onSuccess: () => {
        toast.success("Expediente eliminado");
        invalidate();
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};
