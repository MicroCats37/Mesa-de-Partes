import { z } from "zod";
import { createRootSchema } from "../root"; 
import { AnexoUISchema } from "../anexos";

// =====================================================================
// 1. CAMPOS BASE (Copia exacta de tus campos comunes)
// =====================================================================
const ExpedienteBaseFields = {
  tipo_persona: z.string().default("NATURAL"),
  dni: z.string().nullable().default(""),
  ruc: z.string().nullable().default(null),
  razon_social: z.string().nullable().default(null),
  apellidos: z.string().nullable().default(""),
  nombres: z.string().nullable().default(""),
  cip: z.string().nullable().default(null),
  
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

  observaciones: z.string().nullable().default(""),
  anexos: z.array(AnexoUISchema).default([]),
};

// =====================================================================
// 2. CREATE SCHEMA (Archivo obligatorio)
// =====================================================================
export const ExpedienteCreateSchema = z.object({
  ...ExpedienteBaseFields,
  
  // Aceptamos File o Null inicialmente
  archivo_principal: z.union([z.instanceof(File), z.null()])
    .default(null) // 1. Valor por defecto seguro para React Hook Form
    .refine((val) => val instanceof File, { // 2. Validación estricta: Solo pasa si es File
      message: "El archivo principal es obligatorio.",
    }),
});


// =====================================================================
// 3. UPDATE SCHEMA (Archivo opcional)
// =====================================================================
export const ExpedienteUpdateSchema = z.object({
  ...ExpedienteBaseFields,

  // En update es opcional, puede venir un string (URL) o un File nuevo
  archivo_principal: z.union([
    z.instanceof(File),
    z.string(),
    z.null()
  ]).optional().nullable(),
});

export type ExpedienteUpdateFormData = z.infer<typeof ExpedienteUpdateSchema>;
export type ExpedienteCreateFormData = z.infer<typeof ExpedienteCreateSchema>;