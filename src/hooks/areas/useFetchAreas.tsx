// src/services/areas.ts
import { useApiQuery } from "@/hooks/useApiQuery";
import { AreasResponseSchema } from "@/validations/general/areas";


export const AREAS_QUERY_KEY = ["areas"];

export const useFetchAreas = () => {
  return useApiQuery({
    queryKey: AREAS_QUERY_KEY,
    url: "/api/areas/", 
    schema: AreasResponseSchema,
    
    // 👇 AQUÍ ES DONDE PASAS EL STALE TIME
    queryOptions: {
      staleTime: Infinity,      // Nunca se considera vieja la data
      gcTime: Infinity,         // Nunca se borra de la memoria (antes cacheTime)
      refetchOnWindowFocus: false, // No recargar al cambiar de pestaña
      refetchOnMount: false,    // No recargar al volver a montar el componente
      retry: 2,                 // Reintentar 2 veces si falla
    },
  });
};