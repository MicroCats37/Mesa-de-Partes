import api from "@/lib/api/config";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";

import type { AxiosError } from "axios";
import { z } from "zod";
import { toast } from "sonner";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  EXPEDIENTES_QUERY_KEY,
  invalidateExpedientesList,
} from "../../expedientes/_hooks/useExpedientes";
import {
  Solicitud,
  SolicitudCreate,
  SolicitudSchema,
  SolicitudUpdate,
  SolicitudFormUpdateSchema,
} from "@/validations/solicitudes";

const SolicitudListResponseSchema = z.object({
  results: z.array(SolicitudSchema),
});

type SolicitudListResponse = z.infer<typeof SolicitudListResponseSchema>;

const SOLICITUDES_QUERY_KEY: QueryKey = ["solicitudes"];

/**
 * Hook para obtener TODAS las solicitudes. (GET /api/solicitudes/)
 */
export const useFetchSolicitudes = () => {
  return useApiQuery<SolicitudListResponse>({
    queryKey: [...SOLICITUDES_QUERY_KEY, "all"],
    url: "/api/solicitudes/",
    schema: SolicitudListResponseSchema,
    queryOptions: {
      staleTime: Infinity, // 5 min
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

/**
 * Hook para obtener las solicitudes ASIGNADAS. (GET /api/solicitudes/asignadas)
 */
export const useFetchSolicitudesAsignadas = () => {
  return useApiQuery<SolicitudListResponse>({
    queryKey: [...SOLICITUDES_QUERY_KEY, "asignadas"],
    url: "/api/solicitudes/asignadas/",
    schema: SolicitudListResponseSchema,
    queryOptions: {
      staleTime: Infinity, // 5 min
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

/**
 * Hook para obtener las solicitudes CREADAS por el usuario. (GET /api/solicitudes/creadas)
 */
export const useFetchSolicitudesCreadas = () => {
  return useApiQuery<SolicitudListResponse>({
    queryKey: [...SOLICITUDES_QUERY_KEY, "creadas"],
    url: "/api/solicitudes/creadas/",
    schema: SolicitudListResponseSchema,
    queryOptions: {
      staleTime: Infinity, // 5 min
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

/**
 * Hook para obtener las solicitudes de MI ÁREA. (GET /api/solicitudes/mi_area)
 */
export const useFetchSolicitudesMiArea = () => {
  return useApiQuery<SolicitudListResponse>({
    queryKey: [...SOLICITUDES_QUERY_KEY, "mi-area"],
    url: "/api/solicitudes/mi-area/",
    schema: SolicitudListResponseSchema,
    queryOptions: {
      staleTime: Infinity, // 5 min
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  });
};

const invalidateAllSolicitudes = (
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  queryClient.invalidateQueries({ queryKey: SOLICITUDES_QUERY_KEY });
};

/**
 * Hook para CREAR una nueva solicitud (POST).
 */
export const useCreateSolicitud = () => {
  const queryClient = useQueryClient();

  return useMutation<SolicitudUpdate, AxiosError, SolicitudCreate>({
    mutationFn: async (data) => {
      console.log("[v0] Creating solicitud with data:", data);
      const response = await api.post("/api/solicitudes/", data);
      console.log("[v0] Create solicitud response:", response.data);
      return SolicitudFormUpdateSchema.parse(response.data);
    },

    onSuccess: () => {
      toast.success("Solicitud creada correctamente");

      // 🔄 Refrescar todas las solicitudes (con o sin filtros)
      queryClient.invalidateQueries({
        queryKey: SOLICITUDES_QUERY_KEY,
      });

      // 🔄 Refrescar listado general de expedientes
      invalidateExpedientesList(queryClient);

      // 🔄 Refrescar expedientes creados sin solicitud
      queryClient.invalidateQueries({
        queryKey: [...EXPEDIENTES_QUERY_KEY, "creadas-sin-solicitud"],
      });
    },

    onError: (error: any) => {
      console.error("[v0] Error creating solicitud:", error);
      toast.error(
        `Error al crear solicitud: ${
          error.response?.data?.message?.response || error.message
        }`,
      );
    },
  });
};
/**
 * Hook para ACTUALIZAR (PATCH) una solicitud existente.
 */
export const usePatchUpdateSolicitud = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SolicitudUpdate,
    AxiosError,
    { id: number; data: SolicitudUpdate }
  >({
    mutationFn: async ({ id, data }) => {
      console.log("[v0] Updating solicitud", id, "with data:", data);
      const response = await api.patch(`/api/solicitudes/${id}/`, data);
      console.log("[v0] Update solicitud response:", response.data);
      return SolicitudFormUpdateSchema.parse(response.data);
    },
    onSuccess: () => {
      toast.success("Solicitud actualizada correctamente");
      queryClient.invalidateQueries({ queryKey: SOLICITUDES_QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("[v0] Error updating solicitud:", error);
      toast.error(
        `Error al actualizar solicitud: ${error.response?.data?.message?.response || error.message}`,
      );
    },
  });
};

/**
 * Hook para ACTUALIZAR (PUT) una solicitud existente.
 */
export const usePutUpdateSolicitud = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Solicitud,
    AxiosError,
    { id: number; data: SolicitudUpdate }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/api/solicitudes/${id}/`, data);
      return SolicitudSchema.parse(response.data);
    },
    onSuccess: () => {
      invalidateAllSolicitudes(queryClient);
    },
  });
};

/**
 * Hook para ELIMINAR (DELETE) una solicitud por ID.
 */
export const useDeleteSolicitud = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError, number>({
    mutationFn: async (id: number) => {
      await api.delete(`/api/solicitudes/${id}/`);
    },
    onSuccess: () => {
      invalidateAllSolicitudes(queryClient);
    },
  });
};

const SolicitudPaginatedResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(SolicitudSchema),
});

type SolicitudPaginatedResponse = z.infer<
  typeof SolicitudPaginatedResponseSchema
>;

interface PaginationParams {
  limit?: number;
  offset?: number;
}

/**
 * Hook para obtener solicitudes con paginación (GET /api/solicitudes/)
 */
export const useFetchSolicitudesPaginated = (params?: PaginationParams) => {
  return useQuery<SolicitudPaginatedResponse, AxiosError>({
    queryKey: [
      ...SOLICITUDES_QUERY_KEY,
      "paginated",
      params?.offset ?? 0,
      params?.limit ?? 10,
    ],
    queryFn: async () => {
      const response = await api.get("/api/solicitudes/", { params });
      return SolicitudPaginatedResponseSchema.parse(response.data);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

/**
 * Hook para obtener solicitudes asignadas al usuario con paginación
 */
export const useFetchSolicitudesAsignadasPaginated = (
  params?: PaginationParams,
) => {
  return useQuery<SolicitudPaginatedResponse, AxiosError>({
    queryKey: [
      ...SOLICITUDES_QUERY_KEY,
      "asignadas",
      params?.offset ?? 0,
      params?.limit ?? 10,
    ],
    queryFn: async () => {
      const response = await api.get("/api/solicitudes/asignadas/", { params });
      return SolicitudPaginatedResponseSchema.parse(response.data);
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

/**
 * Hook para obtener solicitudes creadas por el usuario con paginación
 */
export const useFetchSolicitudesCreadasPaginated = (
  params?: PaginationParams,
) => {
  return useQuery<SolicitudPaginatedResponse, AxiosError>({
    queryKey: [
      ...SOLICITUDES_QUERY_KEY,
      "creadas",
      params?.offset ?? 0,
      params?.limit ?? 10,
    ],
    queryFn: async () => {
      const response = await api.get("/api/solicitudes/creadas/", { params });
      return SolicitudPaginatedResponseSchema.parse(response.data);
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

/**
 * Hook para obtener solicitudes del área del usuario con paginación
 */
export const useFetchSolicitudesMiAreaPaginated = (
  params?: PaginationParams,
) => {
  return useQuery<SolicitudPaginatedResponse, AxiosError>({
    queryKey: [
      ...SOLICITUDES_QUERY_KEY,
      "mi-area",
      params?.offset ?? 0,
      params?.limit ?? 10,
    ],
    queryFn: async () => {
      const response = await api.get("/api/solicitudes/mi-area/", { params });
      return SolicitudPaginatedResponseSchema.parse(response.data);
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};
