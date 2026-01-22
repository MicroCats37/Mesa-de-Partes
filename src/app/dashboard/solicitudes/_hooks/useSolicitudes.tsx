// src/app/dashboard/solicitudes/_hooks/useSolicitudes.ts
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useApiCreate } from "@/hooks/useApiCreate";
import { useApiDelete } from "@/hooks/useApiDelete";
// Hooks genéricos base
import { useApiQuery } from "@/hooks/useApiQuery";
import { useApiUpdate } from "@/hooks/useApiUpdate";

import {
  type SolicitudCard,
  SolicitudCardSchema,
  SolicitudCreateFormData,
  SolicitudUpdateFormData,

} from "@/validations/solicitudes";

import {
  EXPEDIENTES_QUERY_KEY,
  invalidateExpedientesList,
} from "../../expedientes/_hooks/useExpedientes";

// --- ESQUEMAS DE RESPUESTA ---
const SolicitudPaginatedResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(SolicitudCardSchema),
});

export type SolicitudPaginatedResponse = z.infer<
  typeof SolicitudPaginatedResponseSchema
>;

/** * TIPO FLEXIBLE PARA QUERY PARAMS
 * Permite cualquier string como llave para soportar filtros dinámicos del backend
 */
export type SolicitudQueryParams = Record<
  string,
  string | number | boolean | undefined
>;

export const SOLICITUDES_QUERY_KEY = ["solicitudes"] as const;

// --- HELPER DE INVALIDACIÓN ---
const useSolicitudInvalidator = () => {
  const queryClient = useQueryClient();
  return () => {
    // Invalida todas las versiones de solicitudes
    queryClient.invalidateQueries({ queryKey: SOLICITUDES_QUERY_KEY });
    // Invalida expedientes para mantener sincronía
    invalidateExpedientesList(queryClient);
    queryClient.invalidateQueries({
      queryKey: [...EXPEDIENTES_QUERY_KEY, "creadas-sin-solicitud"],
    });
  };
};

// --- HOOKS DE CONSULTA ---

/** * Obtiene todas las solicitudes con filtros dinámicos
 * @param params - Objeto con filtros (ej: { search: 'abc', estado: 'PEN', page: 1 })
 */
export const useFetchSolicitudes = (params?: SolicitudQueryParams) => {
  return useApiQuery({
    // La inclusión de params en la queryKey permite que React Query
    // detecte cambios en la URL y haga refetch automáticamente.
    queryKey: [...SOLICITUDES_QUERY_KEY, "list", params],
    url: "/api/solicitudes/?view=card",
    params: params as Record<string, unknown> | undefined,
    schema: SolicitudPaginatedResponseSchema,
    queryOptions: {
      staleTime: Infinity, // 5 min
      // Mantiene los datos actuales en pantalla mientras se cargan los filtrados (evita parpadeos)
      placeholderData: (previousData) => previousData,
    },
  });
};

/**
 * Obtiene el detalle de una solicitud específica por su ID
 * @param id - El ID de la solicitud (number o string)
 */
export const useFetchSolicitudById = (
  id: number | string | undefined | null,
) => {
  return useApiQuery({
    // 1. QueryKey única incluyendo el ID para cachear por separado cada solicitud
    queryKey: [...SOLICITUDES_QUERY_KEY, "detail", id],

    // 2. URL dinámica. Si no hay ID, pasamos null para que useApiQuery lo maneje (o el enabled lo bloquee)
    url: id ? `/api/solicitudes/${id}/` : null,

    // 3. Schema para validar un SOLO objeto solicitud (no paginado)
    schema: SolicitudCardSchema,

    // 4. Opciones de React Query
    queryOptions: {
      // Solo se ejecuta si existe un ID válido
      enabled: !!id,

      // Mantiene la data en caché por 5 minutos antes de considerarla "vieja"
      staleTime: 1000 * 60 * 5,

      // Si falla, no reintentar infinitamente si es un 404
      retry: (failureCount, error) => {
        if (error.response?.status === 404) return false;
        return failureCount < 2;
      },
    },
  });
};

/** Obtiene solicitudes asignadas con filtros */
export const useFetchSolicitudesAsignadas = (params?: SolicitudQueryParams) => {
  return useApiQuery({
    queryKey: [...SOLICITUDES_QUERY_KEY, "asignadas", params],
    url: "/api/solicitudes/asignadas/?view=card",
    params: params as Record<string, unknown> | undefined,
    schema: SolicitudPaginatedResponseSchema,
    queryOptions: { placeholderData: (previousData) => previousData },
  });
};

/** Obtiene solicitudes creadas por el usuario con filtros */
export const useFetchSolicitudesCreadas = (params?: SolicitudQueryParams) => {
  return useApiQuery({
    queryKey: [...SOLICITUDES_QUERY_KEY, "creadas", params],
    url: "/api/solicitudes/creadas/?view=card",
    params: params as Record<string, unknown> | undefined,
    schema: SolicitudPaginatedResponseSchema,
    queryOptions: { placeholderData: (previousData) => previousData },
  });
};

/** Obtiene solicitudes del área del usuario con filtros */
export const useFetchSolicitudesMiArea = (params?: SolicitudQueryParams) => {
  return useApiQuery({
    queryKey: [...SOLICITUDES_QUERY_KEY, "mi-area", params],
    url: "/api/solicitudes/mi-area/?view=card",
    params: params as Record<string, unknown> | undefined,
    schema: SolicitudPaginatedResponseSchema,
    queryOptions: { placeholderData: (previousData) => previousData },
  });
};

export const useFetchSolicitudesAdjuntadas = (
  params?: SolicitudQueryParams,
) => {
  return useApiQuery({
    queryKey: [...SOLICITUDES_QUERY_KEY, "adjuntadas", params],
    url: "/api/solicitudes/adjuntadas/?view=card",
    params: params as Record<string, unknown> | undefined,
    schema: SolicitudPaginatedResponseSchema,
    queryOptions: { placeholderData: (previousData) => previousData },
  });
};

// --- HOOKS DE ACCIÓN (MUTATIONS) ---

export const useCreateSolicitud = () => {
  const invalidate = useSolicitudInvalidator();
  return useApiCreate<SolicitudCard, FormData | SolicitudCreateFormData>({
    url: "/api/solicitudes/",

    options: {
      onSuccess: () => {
        toast.success("Solicitud creada correctamente");
        invalidate();
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useUpdateSolicitud = () => {
  const invalidate = useSolicitudInvalidator();
  return useApiUpdate<SolicitudCard, FormData | SolicitudUpdateFormData>({
    baseUrl: "/api/solicitudes",
    method: "PATCH",
    //schema: SolicitudCardSchema,
    options: {
      onSuccess: () => {
        toast.success("Solicitud actualizada correctamente");
        invalidate();
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useDeleteSolicitud = () => {
  const invalidate = useSolicitudInvalidator();
  return useApiDelete({
    baseUrl: "/api/solicitudes",
    options: {
      onSuccess: () => {
        toast.success("Solicitud eliminada");
        invalidate();
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};
