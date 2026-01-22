// src/common/utils/schemas/areas.ts
import { z } from "zod";

// 1. Schema de una sola Área
export const AreaSchema = z.object({
  id: z.number().optional(),
  nombre: z.string(),
  descripcion: z.string().optional().nullable(),
  slug: z.string(),
});

export const AreasResponseSchema = z.array(AreaSchema);
// 3. Tipos Inferidos
export type AreaType = z.infer<typeof AreaSchema>;
export type AreaResponseType = z.infer<typeof AreasResponseSchema>; 