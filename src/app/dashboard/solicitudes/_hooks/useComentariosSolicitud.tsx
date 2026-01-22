// src/app/dashboard/solicitudes/_hooks/useSolicitudes.ts

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApiCreate } from "@/hooks/useApiCreate";
import { ComentarioCreateForm, ComentarioFormCreateSchema, ComentarioType } from "@/validations/solicitudes";

/**
 * Hook refactorizado para crear comentarios.
 */
export const usePostComentario = (solicitudId: string) => {
  const queryClient = useQueryClient();

  return useApiCreate<ComentarioType, FormData>({
    url: `/api/comentarios-solicitud/`,
    options: {
      onSuccess: () => {
        // Invalidaciones múltiples
        queryClient.invalidateQueries({ queryKey: ["solicitudes"] });
        queryClient.invalidateQueries({
          queryKey: ["solicitudes", solicitudId],
        });
        queryClient.invalidateQueries({
          queryKey: ["comentarios-solicitud", { solicitud_id: solicitudId }],
        });

        toast.success("Comentario publicado exitosamente.");
      },
      onError: (error: any) => {
        // El error ya viene como string gracias al throw new Error() del hook genérico
        toast.error(error.message);
      },
    },
  });
};
