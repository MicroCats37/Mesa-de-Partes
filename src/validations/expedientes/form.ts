import z from "zod";

export const ExpedienteFormDataSchema = z.object({
  // 1. TIPO DE PERSONA
  tipo_persona: z.string().default("NATURAL"),

  // 2. CAMPOS CONDICIONALES (Los dejamos "relajados" aquí)
  // Quitamos el .min(8) de aquí para validarlo abajo según el caso
  dni: z.string().nullable().default(""),
  ruc: z.string().nullable().default(null),
  razon_social: z.string().nullable().default(null),
  apellidos: z.string().nullable().default(""),
  nombres: z.string().nullable().default(""),
  cip: z.string().nullable().default(null),
  // 3. CAMPOS COMUNES (Siempre obligatorios)
  telefono: z.string().nullable().default(""),
  correo: z.string().nullable().default(""),
  tipo_documento: z
    .string()
    .min(1, "Seleccione un tipo de documento.")
    .default("SOLICITUD"),
  numero_documento: z
    .string()
    .min(1, "El número de documento es requerido.")
    .default(""),

  numero_folios: z.coerce.number().int().min(0).default(0),
  asunto: z
    .string()
    .min(5, "El asunto debe tener al menos 5 caracteres.")
    .default(""),

  // Tu lógica de archivo (se mantiene igual)
  archivo_principal: z
    .union([
      z.any(), // Pongo any para el ejemplo, usa tu ArchivoPrincipalFormSchema
      z.string(),
      z.null(),
    ])
    .refine((val) => val !== null, {
      message: "El archivo principal es obligatorio.",
    })
    .default(null),

  observaciones: z.string().nullable().default(""),
  anexos: z.array(z.any()).default([]), // Usa tu AnexoUISchema
});

export type ExpedienteFormData = z.infer<typeof ExpedienteFormDataSchema>;
