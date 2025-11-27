// src/schemas/expediente.ts
import { z } from "zod";
import {
  EstadoSolicitudSchema,
  UsuarioNestedSolicitudSchema,
} from "../solicitudes";

// --- Esquema Base para Lectura (Expediente) ---

// Definimos el Schema principal de la respuesta GET
export const UsuarioNBaseSchema = z.object({
  id: z.number().int().positive(),
  username: z.string(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  email: z.string(),
});

export const ExpedienteArchivoAnexoGetSchema = z.object({
  id: z.number().int().positive(),
  archivo_anexo: z.url(),
  descripcion: z.string(),
  fecha_creacion: z
    .string()
    .describe("Fecha límite para completar la solicitud "),
});

const SolicitudNestedExpedienteShema = z.object({
  id: z.number().describe("ID interno de la solicitud"),
  estado: z
    .string()
    .describe("Estado actual de la solicitud (Ej: EN_REVISION)"),
  usuario_asignado: UsuarioNBaseSchema.describe(
    "Objeto del usuario responsable",
  ),
  finalizado: z.boolean().describe("Indica si la solicitud está finalizada"),

  // Fechas ISO 8601
  // Usamos z.string() porque al hacer GET, vienen como strings con formato ISO
  fecha_creacion: z
    .string()
    .describe("Fecha y hora de creación de la solicitud "),
  fecha_limite: z
    .string()
    .describe("Fecha límite para completar la solicitud "),

  // Nullable: Indica que este campo puede ser string (fecha) o null
  fecha_cierre: z
    .string()
    .nullable()
    .describe("Fecha y hora de cierre  o null"),
});

// --- Esquema Base para Lectura (Expediente) ---
export const ExpedienteSchema = z.object({
  id: z.number().int().positive(),
  id_publico: z.string().min(1),
  tipo_persona: z.string(),
  dni: z.string().nullable(),
  ruc: z.string().nullable(),
  razon_social: z.string().nullable(),
  apellidos: z.string(),
  nombres: z.string(),
  telefono: z.string(),
  correo: z.string(),
  departamento: z.string(),
  provincia: z.string(),
  distrito: z.string(),
  tipo_documento: z.string(),
  numero_documento: z.string(),
  numero_folios: z.number().int().positive(),
  asunto: z.string(),
  archivo_principal: z.url(),
  archivos_anexados: z.array(ExpedienteArchivoAnexoGetSchema),
  solicitud: SolicitudNestedExpedienteShema.nullable(),
  creado_por: UsuarioNBaseSchema,
  fecha_creacion: z
    .string()
    .describe("Fecha de creacion para completar la solicitud "),
  fecha_actualizacion: z
    .string()
    .describe("Fecha de acualizacion para completar la solicitud "),
});

const MAX_FILE_SIZE = 5000000; // 5MB
export const ArchivoPrincipalFormSchema = z
  .custom<File>((val) => val instanceof File, {
    message: "Se espera un objeto de Archivo (File).",
  })
  .refine(
    (file) => file.type === "application/pdf",
    "El archivo principal debe ser un PDF.",
  )
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    `El tamaño máximo del archivo es ${MAX_FILE_SIZE / 1000000}MB.`,
  );

export const ExpedienteArchivoAnexoFormSchema = z.object({
  archivo_anexo: ArchivoPrincipalFormSchema,
  descripcion: z.string().min(1, "Describa el documento"),
});

// --- Esquema de Datos de Envío (FormData) ---

// Usamos Omit del tipo original, pero Zod requiere definir los campos explícitamente.
// Los campos 'archivo_principal' y 'archivo_anexos' son los que contienen File,
// por lo tanto, deben ser File | null en el ENVÍO.
const PDF_MIME_TYPE = "multipart/form-data";

export const ExpedienteFormDataSchema = z.object({
  // Campos de Texto Requeridos
  tipo_persona: z.string().min(1, "El tipo de persona no puede estar vacío."),

  dni: z.string().min(8, "El DNI requiere 8 caracteres."),

  ruc: z.string().min(8, "El RUC requiere 11 caracteres.").nullable(),

  razon_social: z.string().min(8, "La razón social es ").nullable(),

  apellidos: z.string().min(2, "Los apellidos son requeridos."),

  nombres: z.string().min(2, "Los nombres son requeridos."),

  telefono: z.string().min(6, "El teléfono es requerido."),

  correo: z.string().email({
    message: "Debe ser un correo electrónico válido.",
  }),

  departamento: z.string().min(1, "Seleccione un departamento."),
  provincia: z.string().min(1, "Seleccione una provincia."),
  distrito: z.string().min(1, "Seleccione un distrito."),

  tipo_documento: z.string().min(1, "Seleccione un tipo de documento."),
  numero_documento: z.string().min(1, "El número de documento es requerido."),

  // Campo Numérico
  numero_folios: z
    .number()
    .int()
    .positive("El número de folios debe ser positivo."),

  asunto: z.string().min(5, "El asunto debe tener al menos 5 caracteres."),

  // ----------------------------------------------------
  // 🚨 Archivo Principal: Requerido, debe ser un objeto File y de tipo PDF
  // Usamos z.unknown() por seguridad de TypeScript.
  archivo_principal: ArchivoPrincipalFormSchema,
  archivos_anexados: z.array(ExpedienteArchivoAnexoFormSchema),
});

// Tipo derivado para usar en React Hook Form y TypeScript
export type ExpedienteFormValues = z.infer<typeof ExpedienteFormDataSchema>;
// --- Esquema de Respuesta de Lista (Paginación) ---

// Asumimos el mismo formato paginado que Solicitudes
export const ExpedienteListResponseSchema = z.object({
  count: z.number().int().nullable(),
  next: z.string().url().nullable(),
  previous: z.string().url().nullable(),
  results: z.array(ExpedienteSchema),
});

// --- Tipos Inferidos ---

export type Expediente = z.infer<typeof ExpedienteSchema>;
export type ExpedienteFormData = z.infer<typeof ExpedienteFormDataSchema>;
export type ExpedienteListResponse = z.infer<
  typeof ExpedienteListResponseSchema
>;
