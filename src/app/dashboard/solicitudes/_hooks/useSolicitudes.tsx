// src/app/dashboard/solicitudes/_hooks/useSolicitudes.ts
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";

// IMPORTANTE: Asegúrate de importar tu instancia de axios aquí
// Si tu useApiQuery usa una instancia interna, necesitaremos importar la misma para el prefetch


import { useApiCreate } from "@/hooks/useApiCreate";
import { useApiDelete } from "@/hooks/useApiDelete";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useApiUpdate } from "@/hooks/useApiUpdate";

import {
  type Solicitud,
  type SolicitudCard,
  SolicitudCardSchema,
  SolicitudCreateFormData,
  SolicitudUpdateFormData,
} from "@/validations/solicitudes";

import {
  EXPEDIENTES_QUERY_KEY,
} from "../../expedientes/_hooks/useExpedientes";
import api from "@/lib/api/config";
import {
  mergeUpdateInPaginatedCache,
  prependToPaginatedCache,
  removeFromPaginatedCache,
} from "@/lib/react-query/cache-utils";

// --- ESQUEMAS Y TIPOS ---

const SolicitudPaginatedResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(SolicitudCardSchema),
});

export type SolicitudPaginatedResponse = z.infer<typeof SolicitudPaginatedResponseSchema>;

export type SolicitudQueryParams = Record<string, string | number | boolean | undefined>;

export const SOLICITUDES_QUERY_KEY = ["solicitudes"] as const;

// --- 1. CONFIGURACIÓN DE ENDPOINTS (MAPA DE VISTAS) ---
// Aquí definimos qué URL corresponde a cada pestaña
const ENDPOINT_MAP: Record<string, string> = {
  "": "/api/solicitudes/?view=card", // Vista por defecto (Todas)
  "asignadas": "/api/solicitudes/asignadas/?view=card",
  "creadas": "/api/solicitudes/creadas/?view=card",
  "mi-area": "/api/solicitudes/mi-area/?view=card",
  "adjuntadas": "/api/solicitudes/adjuntadas/?view=card",
};

// --- 2. FUNCIÓN DE FETCH (PARA PREFETCHING) ---
// Esta función vive fuera del hook para poder usarla en onMouseEnter
export const fetchSolicitudesFn = async (viewType: string, params?: SolicitudQueryParams) => {
  const currentView = viewType || "";
  const endpoint = ENDPOINT_MAP[currentView] || ENDPOINT_MAP[""];

  // Usamos tu instancia de axios (api)
  const { data } = await api.get(endpoint, { params });
  return data;
};

// --- 3. HOOK DINÁMICO (LA SOLUCIÓN) ---
// Reemplaza a todos los hooks individuales (asignadas, creadas, etc.)
export const useFetchSolicitudesDinamicas = (
  viewType: string | undefined,
  params?: SolicitudQueryParams
) => {
  const currentView = viewType || "";
  const url = ENDPOINT_MAP[currentView] || ENDPOINT_MAP[""];

  return useApiQuery({
    // La clave incluye la vista actual, así React Query sabe separar el caché
    queryKey: [...SOLICITUDES_QUERY_KEY, currentView, params],
    url: url,
    params: params as Record<string, unknown> | undefined,
    schema: SolicitudPaginatedResponseSchema,
    queryOptions: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      // Esto mantiene los datos viejos visibles mientras cargan los nuevos (adiós parpadeos)
      placeholderData: (previousData) => previousData,
    },
  });
};

// --- 4. HOOKS ESPECÍFICOS (Detalle) ---

export const useFetchSolicitudById = (id: number | string | undefined | null) => {
  return useApiQuery({
    queryKey: [...SOLICITUDES_QUERY_KEY, "detail", id],
    url: id ? `/api/solicitudes/${id}/` : null,
    schema: SolicitudCardSchema,
    queryOptions: {
      enabled: !!id,
      staleTime: 1000 * 60 * 5,
      retry: (failureCount, error) => {
        if (error.response?.status === 404) return false;
        return failureCount < 2;
      },
    },
  });
};

// --- MUTATIONS (CREAR, EDITAR, ELIMINAR) ---

export const useCreateSolicitud = () => {
  const queryClient = useQueryClient();

  return useApiCreate<SolicitudCard, FormData | SolicitudCreateFormData>({
    url: "/api/solicitudes/",
    options: {
      onSuccess: (newSolicitud) => {
        // PREPEND: Agrega la nueva solicitud al inicio de todas las listas
        prependToPaginatedCache<SolicitudCard>(
          queryClient,
          SOLICITUDES_QUERY_KEY,
          newSolicitud
        );

        // Invalida expedientes (la nueva solicitud afecta al expediente padre)
        queryClient.invalidateQueries({ queryKey: EXPEDIENTES_QUERY_KEY });

        toast.success("Solicitud creada correctamente");
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useUpdateSolicitud = () => {
  const queryClient = useQueryClient();

  return useApiUpdate<Solicitud, FormData | SolicitudUpdateFormData>({
    baseUrl: "/api/solicitudes",
    method: "PATCH",
    options: {
      onSuccess: (updatedSolicitud) => {
        // MERGE: Actualiza la solicitud PRESERVANDO el expediente del caché viejo
        mergeUpdateInPaginatedCache<SolicitudCard>(
          queryClient,
          SOLICITUDES_QUERY_KEY,
          updatedSolicitud as unknown as SolicitudCard,
          ["expediente"]
        );

        // Invalida expedientes (para sincronizar la otra vista)
        queryClient.invalidateQueries({ queryKey: EXPEDIENTES_QUERY_KEY });

        toast.success("Solicitud actualizada correctamente");
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useDeleteSolicitud = () => {
  const queryClient = useQueryClient();

  return useApiDelete({
    baseUrl: "/api/solicitudes",
    options: {
      onSuccess: (_data, id) => {
        // REMOVE: Elimina la solicitud de todas las listas paginadas
        removeFromPaginatedCache<SolicitudCard>(
          queryClient,
          SOLICITUDES_QUERY_KEY,
          id
        );

        // Invalida expedientes (el expediente padre ya no tiene solicitud)
        queryClient.invalidateQueries({ queryKey: EXPEDIENTES_QUERY_KEY });

        toast.success("Solicitud eliminada");
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};