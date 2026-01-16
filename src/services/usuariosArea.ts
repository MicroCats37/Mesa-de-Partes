import { useApiQuery } from "@/hooks/useApiQuery";
import {
  type PerfilUsuarioListResponse,
  PerfilUsuarioListResponseSchema,
} from "@/schemas/auth";

export function useFetchUsuariosPorArea(slugArea: string | null) {
  return useApiQuery<PerfilUsuarioListResponse>({
    queryKey: ["perfil-usuario", "area", slugArea],
    url: slugArea
      ? `/api/perfil-usuario/?area__slug=${encodeURIComponent(slugArea)}`
      : null,
    schema: PerfilUsuarioListResponseSchema,
  });
}
