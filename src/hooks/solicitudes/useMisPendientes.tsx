// src/hooks/solicitudes/useMisPendientes.ts
import { useApiQuery } from "@/hooks/useApiQuery"; // Tu componente
import {
  type MisPendientesResponse,
  MisPendientesResponseSchema,
} from "@/validations/pendientes";

export const useMisPendientes = () => {
  return useApiQuery<MisPendientesResponse>({
    queryKey: ["mis-pendientes"],
    url: "api/pendientes/",
    schema: MisPendientesResponseSchema,
    queryOptions: {
      // Opciones extra de React Query si las necesitas
      refetchOnWindowFocus: false,
    },
  });
};
