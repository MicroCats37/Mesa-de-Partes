// src/schemas/expediente.ts
import { z } from "zod";
import { SolicitudSchema } from "../solicitudes";
// ==========================================
// 1. SCHEMAS DE LECTURA (GET - API RESPONSE)
// ==========================================

// Definimos el Schema principal de la respuesta GET (Tal cual tu archivo original)
export const UsuarioBaseSchema = z.object({
  id: z.number().int().positive(),
  username: z.string(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  email: z.string(),
  area: z
    .object({
      nombre: z.string(),
      descripcion: z.string(),
      slug: z.string()
    }),
  roles: z.array(z.string())
});

export const ExpedienteArchivoAnexoGetSchema = z.object({
  id: z.string(),
  archivo_anexo: z.string(),
  descripcion: z.string(),
  fecha_creacion: z
    .string()
    .describe("Fecha límite para completar la solicitud "),
});



export const ExpedienteSchema = z.object({
  id: z.string(),
  id_publico: z.string(),
  tipo_persona: z.string(),
  dni: z.string().nullable().or(z.literal("")),
  ruc: z.string().nullable().or(z.literal("")),
  razon_social: z.string().nullable().or(z.literal("")),
  apellidos: z.string().nullable().or(z.literal("")),
  nombres: z.string().nullable().or(z.literal("")),
  telefono: z.string().nullable().or(z.literal("")),
  correo: z.string().nullable().or(z.literal("")),
  cip: z.string().nullable().or(z.literal("")),
  tipo_documento: z.string(),
  numero_documento: z.string(),
  numero_folios: z.coerce.number().int().min(0),
  asunto: z.string(),
  archivo_principal: z.string(),
  anexos: z.array(ExpedienteArchivoAnexoGetSchema),
  observaciones: z.string().nullable().or(z.literal("")),
  solicitud: SolicitudSchema.nullable().optional(),
  creado_por: UsuarioBaseSchema,
  modificado_por: UsuarioBaseSchema.nullable(),
  fecha_creacion: z.string(),
  fecha_actualizacion: z.string()
});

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
  tipo_documento: z.string().min(1, "Seleccione un tipo de documento.").default("SOLICITUD"),
  numero_documento: z.string().min(1, "El número de documento es requerido.").default(""),

  numero_folios: z.coerce.number().int().min(0).default(0),
  asunto: z.string().min(5, "El asunto debe tener al menos 5 caracteres.").default(""),

  // Tu lógica de archivo (se mantiene igual)
  archivo_principal: z.union([
    z.any(), // Pongo any para el ejemplo, usa tu ArchivoPrincipalFormSchema
    z.string(),
    z.null()
  ]).refine((val) => val !== null, {
    message: "El archivo principal es obligatorio." 
  }).default(null),

  observaciones: z.string().nullable().default(""),
  anexos: z.array(z.any()).default([]), // Usa tu AnexoUISchema
})


// ==========================================
// 2. SCHEMAS DE VALIDACIÓN (FORMULARIOS)
// ==========================================

const MAX_FILE_SIZE = 5000000; // 5MB

// Tu validación estricta original
export const ArchivoPrincipalFormSchema = z
  .custom<File>((val) => val instanceof File, {
    message: "Se espera un objeto de Archivo (File).",
  })
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    `El tamaño máximo del archivo es ${MAX_FILE_SIZE / 1000000}MB.`,
  );

export const ExpedienteArchivoAnexoFormSchema = z.object({
  archivo_anexo: ArchivoPrincipalFormSchema,
  descripcion: z.string().min(1, "Describa el documento"),
});

// Schema para Anexos UI (Lista Dinámica)
const AnexoUISchema = z.object({
  // ID: Opcional para 'create', Obligatorio para 'update'/'delete'
  id: z.string(), 
  
  descripcion: z.string().min(1, "La descripción es requerida.").default(""),
  
  file: z.union([
    z.instanceof(File), 
    z.string(), 
    z.null()
  ]).optional().nullable(),
  
  // 1. SEMÁNTICA BACKEND: Usamos tus verbos exactos
  // 'none' es el estado "quieto" (existente sin cambios)
  action: z.enum(["create", "update", "delete", "none"]).default("create"),
  
}).superRefine((data, ctx) => {
  // 2. VALIDACIONES CRUZADAS SEGÚN TU PYTHON LOGIC
  
  // A. Para 'create', necesitamos el archivo físico obligatoriamente
  if (data.action === "create" && !(data.file instanceof File)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Debe adjuntar un archivo para crear.",
      path: ["file"],
    });
  }

  // B. Para 'update' o 'delete', necesitamos el ID obligatoriamente (Regla de tu backend)
  if ((data.action === "update" || data.action === "delete") && !data.id) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "El ID es obligatorio para editar o eliminar.",
      path: ["id"],
    });
  }
});


// --- Tipos Derivados ---
export type Expediente = z.infer<typeof ExpedienteSchema>;
export type ExpedienteFormData = z.infer<typeof ExpedienteFormDataSchema>;
export type AnexoItem = z.infer<typeof AnexoUISchema>;

// --- Esquema de Respuesta de Lista (Paginación) ---
export const ExpedienteListResponseSchema = z.object({
  count: z.number().int().nullable(),
  next: z.string().url().nullable(),
  previous: z.string().url().nullable(),
  results: z.array(ExpedienteSchema),
});

export type ExpedienteListResponse = z.infer<
  typeof ExpedienteListResponseSchema
>;