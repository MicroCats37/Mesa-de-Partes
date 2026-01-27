// src/app/dashboard/expedientes/_hooks/useExpedientes.ts
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";

// Tu instancia de axios
import { useApiCreate } from "@/hooks/useApiCreate";
import { useApiUpdate } from "@/hooks/useApiUpdate";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useApiDelete } from "@/hooks/useApiDelete";

import {
  type Expediente,
  ExpedienteSchema,
  ExpedienteCreateFormData,
  ExpedienteUpdateFormData,
} from "@/validations/expedientes";
import api from "@/lib/api/config";

// --- CONSTANTES Y ESQUEMAS ---

export const EXPEDIENTES_QUERY_KEY = ["expedientes"] as const;

// Esquema de respuesta paginada
const ExpedientePaginatedResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(ExpedienteSchema),
});

export type ExpedienteQueryParams = Record<string, string | number | boolean | undefined>;

// --- 1. CONFIGURACIÓN DE ENDPOINTS (MAPA DE VISTAS) ---
// Ajusta las rutas según tu backend real
const ENDPOINT_MAP: Record<string, string> = {
  "todos": "/api/expedientes/",
  "mis-expedientes": "/api/expedientes/creadas/",
  "sin-solicitud": "/api/expedientes/creadas-sin-solicitud/",
};

// --- 2. FUNCIÓN DE FETCH (PARA PREFETCHING) ---
export const fetchExpedientesFn = async (viewType: string, params?: ExpedienteQueryParams) => {
  // Si viewType es undefined o vacio, usa la ruta base 'todos'
  const currentView = viewType === "todos" || !viewType ? "todos" : viewType;
  const endpoint = ENDPOINT_MAP[currentView] || ENDPOINT_MAP["todos"];
  const { data } = await api.get(endpoint, { params });
  return data;
};

// --- 3. HOOK DINÁMICO UNIFICADO ---
export const useFetchExpedientesDinamicos = (
  viewType: string | undefined, // 'todos' | 'mis-expedientes' | 'sin-solicitud'
  params?: ExpedienteQueryParams
) => {
  const currentView = viewType === "todos" || !viewType ? "todos" : viewType;
  const url = ENDPOINT_MAP[currentView] || ENDPOINT_MAP["todos"];

  return useApiQuery({
    queryKey: [...EXPEDIENTES_QUERY_KEY, currentView, params],
    url: url,
    params: params as Record<string, unknown> | undefined,
    schema: ExpedientePaginatedResponseSchema,
    queryOptions: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      placeholderData: (previousData) => previousData, // Evita parpadeos
    },
  });
};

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

// --- HELPER DE INVALIDACIÓN ---
export const invalidateExpedientesList = (queryClient: any) => {
  queryClient.invalidateQueries({ queryKey: EXPEDIENTES_QUERY_KEY });
};

const useExpedienteInvalidator = () => {
  const queryClient = useQueryClient();
  return () => invalidateExpedientesList(queryClient);
};

// --- MUTACIONES (CREAR / EDITAR) ---

import {
  prependToPaginatedCache,
  updateInPaginatedCache,
  removeFromPaginatedCache
} from "@/lib/react-query/cache-utils";

export const useCreateExpediente = () => {
  const queryClient = useQueryClient();
  // const invalidate = useExpedienteInvalidator(); // YA NO SE USA

  return useApiCreate<Expediente, ExpedienteCreateFormData | FormData>({
    url: "/api/expedientes/",
    schema: ExpedienteSchema,
    options: {
      onSuccess: (nuevoExpediente) => {
        toast.success("Expediente creado correctamente");
        // 🚀 ACTUALIZACIÓN MANUAL (Cero Latencia)
        // Se agrega a TODAS las listas activas de expedientes
        prependToPaginatedCache(queryClient, EXPEDIENTES_QUERY_KEY, nuevoExpediente);
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useUpdateExpediente = () => {
  const queryClient = useQueryClient();

  return useApiUpdate<Expediente, FormData | ExpedienteUpdateFormData>({
    baseUrl: "/api/expedientes",
    method: "PATCH",
    options: {
      onSuccess: (expedienteActualizado) => {
        toast.success("Expediente actualizado correctamente");
        // 🚀 ACTUALIZACIÓN MANUAL
        updateInPaginatedCache(queryClient, EXPEDIENTES_QUERY_KEY, expedienteActualizado);
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};

export const useDeleteExpediente = () => {
  const queryClient = useQueryClient();

  return useApiDelete({
    baseUrl: "/api/expedientes",
    options: {
      onSuccess: (_, id) => {
        toast.success("Expediente eliminado");
        // 🚀 ACTUALIZACIÓN MANUAL
        removeFromPaginatedCache(queryClient, EXPEDIENTES_QUERY_KEY, id);
      },
      onError: (error: Error) => toast.error(error.message),
    },
  });
};