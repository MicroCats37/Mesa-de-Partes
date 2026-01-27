import { z } from "zod";
import { ESTADOSFLAT } from "@/lib/data/solicitud/estados";
import { AnexoUISchema } from "../anexos";
import { createRootSchema } from "../root";


// =====================================================================
// 1. BASES COMPARTIDAS (Sin Expediente)
// =====================================================================

const SolicitudBaseFields = {
  usuario_asignado: z.number().nullable().optional(),
  usuarios_adjuntados: z.array(z.number()).default([]).optional(),
  anexos: z.array(AnexoUISchema).default([]).optional(),
};

// =====================================================================
// 2. SCHEMA: CREACIÓN (POST) -> AQUÍ SÍ VA EXPEDIENTE
// =====================================================================

export const SolicitudCreateSchema = z.object({
  ...SolicitudBaseFields,
  expediente: z.string().min(1, "Debe vincular un expediente."),
  estado: z.enum(ESTADOSFLAT).default("EN_GESTION_MP"),
  finalizado: z.boolean().default(false).optional(),
}).superRefine((data, ctx) => {
  if (!data.usuario_asignado) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Asigne un responsable para crear la solicitud.",
      path: ["usuario_asignado"],
    });
  }
});

export type SolicitudCreateFormData = z.infer<typeof SolicitudCreateSchema>;

// =====================================================================
// 3. SCHEMA: ACTUALIZACIÓN (PATCH/PUT) -> SIN EXPEDIENTE
// =====================================================================

export const SolicitudUpdateSchema = z.object({
  ...SolicitudBaseFields,

  // ELIMINADO: expediente ya no existe aquí.
  
  estado: z.enum(ESTADOSFLAT).optional(),
  finalizado: z.boolean().optional(),
}).superRefine((data, ctx) => {
  
  if (data.finalizado) {
    const anexosActivos = (data.anexos || []).filter(a => a.action !== 'delete');
    if (anexosActivos.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debe adjuntar evidencia para finalizar.",
        path: ["anexos"],
      });
    }
  }

  if (data.usuario_asignado === null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "La solicitud debe tener un usuario asignado.",
      path: ["usuario_asignado"],
    });
  }
});

export type SolicitudUpdateFormData = z.infer<typeof SolicitudUpdateSchema>;



// =====================================================================
// 4. COMENTARIOS
// =====================================================================

export const ComentarioFormCreateSchema = z.object({
  texto: z.string().min(1).max(1000),
  anexos: z.array(AnexoUISchema).default([]).optional(),
  parent: z.string().optional(),
});

export type ComentarioCreateForm = z.infer<typeof ComentarioFormCreateSchema>;