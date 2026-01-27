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
  type SolicitudCard,
  SolicitudCardSchema,
  SolicitudCreateFormData,
  SolicitudUpdateFormData,
} from "@/validations/solicitudes";

import {
  EXPEDIENTES_QUERY_KEY,
  invalidateExpedientesList,
} from "../../expedientes/_hooks/useExpedientes";
import api from "@/lib/api/config";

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

// --- HELPER DE INVALIDACIÓN ---
const useSolicitudInvalidator = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: SOLICITUDES_QUERY_KEY });
    invalidateExpedientesList(queryClient);
    queryClient.invalidateQueries({
      queryKey: [...EXPEDIENTES_QUERY_KEY, "creadas-sin-solicitud"],
    });
  };
};

// --- MUTATIONS (CREAR, EDITAR, ELIMINAR) ---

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