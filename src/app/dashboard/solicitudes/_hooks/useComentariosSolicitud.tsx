// src/app/dashboard/solicitudes/_hooks/useComentariosSolicitud.ts

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApiCreate } from "@/hooks/useApiCreate";
import { useApiDelete } from "@/hooks/useApiDelete";
import {
  ComentarioType,
  type SolicitudCard
} from "@/validations/solicitudes";
import {
  appendNestedItemInCache,
  removeNestedItemFromCache,
  appendCommentToExpedienteList
} from "@/lib/react-query/cache-utils";
import { SOLICITUDES_QUERY_KEY } from "./useSolicitudes";
import { EXPEDIENTES_QUERY_KEY } from "../../expedientes/_hooks/useExpedientes";

interface ComentarioHookParams {
  solicitudId: string;
  /** Si se proporciona, también invalida el detalle del expediente (para página /expedientes/[id]) */
  expedienteId?: string;
}

/**
 * Hook para crear comentarios con sincronización de caché.
 * Agrega el nuevo comentario al array `comentarios` de la Solicitud en caché.
 */
export const usePostComentario = ({ solicitudId, expedienteId }: ComentarioHookParams) => {
  const queryClient = useQueryClient();

  return useApiCreate<ComentarioType, FormData>({
    url: `/api/comentarios-solicitud/`,
    options: {
      onSuccess: (newComentario) => {
        // APPEND: Agrega el comentario al array anidado de la solicitud
        appendNestedItemInCache<SolicitudCard, ComentarioType>(
          queryClient,
          SOLICITUDES_QUERY_KEY,
          solicitudId,
          "comentarios",
          newComentario
        );

        // ACTUALIZACIÓN CRUZADA: Buscar y actualizar también en la lista de Expedientes
        // Esto arregla el contador en ExpedienteCard cuando se comenta desde ahí
        appendCommentToExpedienteList(
          queryClient,
          EXPEDIENTES_QUERY_KEY,
          solicitudId,
          newComentario
        );

        // Invalida el detalle de la solicitud
        queryClient.invalidateQueries({
          queryKey: [...SOLICITUDES_QUERY_KEY, "detail", solicitudId],
        });

        // Si viene de la página de expediente, invalida también ese detalle
        if (expedienteId) {
          queryClient.invalidateQueries({
            queryKey: [...EXPEDIENTES_QUERY_KEY, "detail", expedienteId],
          });
        }

        toast.success("Comentario publicado exitosamente.");
      },
      onError: (error: Error) => {
        toast.error(error.message);
      },
    },
  });
};

/**
 * Hook para eliminar comentarios con sincronización de caché.
 */
export const useDeleteComentario = ({ solicitudId, expedienteId }: ComentarioHookParams) => {
  const queryClient = useQueryClient();

  return useApiDelete({
    baseUrl: "/api/comentarios-solicitud",
    options: {
      onSuccess: (_data, comentarioId) => {
        // REMOVE: Elimina el comentario del array anidado de la solicitud
        removeNestedItemFromCache<SolicitudCard, ComentarioType>(
          queryClient,
          SOLICITUDES_QUERY_KEY,
          solicitudId,
          "comentarios",
          comentarioId
        );

        // Invalida el detalle de la solicitud
        queryClient.invalidateQueries({
          queryKey: [...SOLICITUDES_QUERY_KEY, "detail", solicitudId],
        });

        // Si viene de la página de expediente, invalida también ese detalle
        if (expedienteId) {
          queryClient.invalidateQueries({
            queryKey: [...EXPEDIENTES_QUERY_KEY, "detail", expedienteId],
          });
        }

        toast.success("Comentario eliminado.");
      },
      onError: (error: Error) => {
        toast.error(error.message);
      },
    },
  });
};
