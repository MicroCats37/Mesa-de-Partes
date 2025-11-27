import { useApiQuery } from "@/hooks/useApiQuery";
import {
  PerfilUsuarioListResponse,
  PerfilUsuarioListResponseSchema,
} from "@/schemas/auth";

export function useFetchUsuariosPorArea(nombreArea: string | null) {
  return useApiQuery<PerfilUsuarioListResponse>({
    queryKey: ["perfil-usuario", "area", nombreArea],
    url: nombreArea
      ? `/api/perfil-usuario/?area__nombre=${encodeURIComponent(nombreArea)}`
      : null,
    schema: PerfilUsuarioListResponseSchema,
  });
}
