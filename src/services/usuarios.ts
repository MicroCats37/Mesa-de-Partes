import { useApiQuery } from "@/hooks/useApiQuery";
import {
  type PerfilUsuarioListResponse,
  PerfilUsuarioListResponseSchema,
} from "@/schemas/auth";

export function useFetchUsuarios() {
  return useApiQuery<PerfilUsuarioListResponse>({
    queryKey: ["perfil-usuario"],
    url: `/api/perfil-usuario/`,
    schema: PerfilUsuarioListResponseSchema,
    params: { limit: 100 },
  });
}
