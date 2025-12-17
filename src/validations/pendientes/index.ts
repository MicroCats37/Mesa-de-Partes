import { z } from "zod";

// 1. Schema para el detalle de una solicitud individual
export const SolicitudDetalleSchema = z.object({
  expediente_id_publico: z.string(),
  id_solicitud: z.number(),
  id_expediente: z.number(),
});

// 2. Schema para el grupo (ej: el bloque de "solicitud_asignado")
export const GrupoSolicitudesSchema = z.object({
  cantidad: z.number(),
  detalle: z.array(SolicitudDetalleSchema),
});

// 3. Schema principal de la respuesta completa
export const MisPendientesResponseSchema = z.object({
  solicitudes_adjuntadas: GrupoSolicitudesSchema,
  solicitud_asignado: GrupoSolicitudesSchema,
});

// 4. Exportamos el Tipo de TypeScript inferido
export type MisPendientesResponse = z.infer<typeof MisPendientesResponseSchema>;
