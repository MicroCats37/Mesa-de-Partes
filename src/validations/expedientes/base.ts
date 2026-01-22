// src/schemas/expediente.ts
import { z } from "zod";
import { ESTADOSFLAT } from "@/lib/data/solicitud/estados";
import { UsuarioBaseSchema } from "../usuario/base";
import { Archivo } from "next/font/google";
import { ArchivoAnexoSchema } from "../anexos";
/* -----------------------------------------------------------
   EXPEDIENTE (nested)
----------------------------------------------------------- */

export const ExpedienteRefNestedSolicitudSchema = z.object({
  id: z.string().describe("ID interno de la base de datos"),
  id_publico: z.string().describe("Identificador público del documento"),
  tipo_documento: z.string().describe("Tipo de documento (Ej: SOLICITUD)"),
  dni: z.string().nullable().or(z.literal("")),
  ruc: z.string().nullable().or(z.literal("")),
  razon_social: z.string().nullable().or(z.literal("")),
  apellidos: z.string().nullable().or(z.literal("")),
  nombres: z.string().nullable().or(z.literal("")),
  telefono: z.string().describe("Teléfono de contacto"),
  correo: z.string().describe("Correo electrónico"),
  creado_por: UsuarioBaseSchema,
  fecha_creacion: z.string().describe("Fecha de creación del expediente"),
});

/* -----------------------------------------------------------
   USUARIO (nested)
----------------------------------------------------------- */

/* -----------------------------------------------------------
   ARCHIVOS ANEXOS DE COMENTARIOS
----------------------------------------------------------- */

/* -----------------------------------------------------------
   COMENTARIOS
----------------------------------------------------------- */
export const ComentarioSolicitudNestedSchema = z.object({
  id: z.string().describe("ID del comentario"),
  solicitud: z.string().describe("ID del comentario"),
  usuario: UsuarioBaseSchema.describe("Usuario que hizo el comentario"),
  texto: z.string().describe("Contenido del comentario"),
  fecha_creacion: z.string().describe("Fecha en que se creó el comentario"),
  anexos: z
    .array(ArchivoAnexoSchema)
    .describe("Archivos anexados al comentario"),
  parent: z
    .string()
    .nullable()
    .describe("Comentario padre en caso de respuesta"),
});

/* -----------------------------------------------------------
   EVIDENCIA ANEXADA A LA SOLICITUD
----------------------------------------------------------- */


/* -----------------------------------------------------------
   USUARIOS ADJUNTADOS
----------------------------------------------------------- */
export const UsuarioAdjuntadoSchema = z.object({
  id: z.string().describe("ID interno del registro"),
  solicitud: z.string().describe("ID de la solicitud asociada"),
  usuario: UsuarioBaseSchema.describe("Datos del usuario adjuntado"),
});

/* -----------------------------------------------------------
   ENUM ESTADO
----------------------------------------------------------- */
export const EstadoSolicitudSchema = z.enum(ESTADOSFLAT);

/* -----------------------------------------------------------
   SCHEMA PRINCIPAL DEL GET
----------------------------------------------------------- */
export const SolicitudSchema = z.object({
  id: z.string(),
  id_publico: z.string(),
  usuario_asignado: UsuarioBaseSchema.describe(
    "Usuario actual asignado a la solicitud",
  ),
  modificado_por: UsuarioBaseSchema.describe(
    "Último usuario que modificó la solicitud",
  ),
  creado_por: UsuarioBaseSchema.describe("Usuario que creó la solicitud"),
  estado: EstadoSolicitudSchema.describe("Estado actual de la solicitud"),
  finalizado: z.boolean().describe("Indica si la solicitud fue finalizada"),
  fecha_creacion: z.string().describe("Fecha de creación de la solicitud"),
  fecha_actualizacion: z.string().describe("Última fecha de modificación"),
  fecha_limite: z
    .string()
    .nullable()
    .describe("Fecha límite para completar la solicitud"),
  fecha_cierre: z.string().nullable().describe("Fecha de cierre definitiva"),

  anexos: z
    .array(ArchivoAnexoSchema)
    .describe("Archivos anexados directamente a la solicitud"),

  usuarios_adjuntados: z
    .array(UsuarioAdjuntadoSchema)
    .describe("Usuarios vinculados o participantes en la solicitud"),

  comentarios: z
    .array(ComentarioSolicitudNestedSchema)
    .describe("Comentarios realizados sobre la solicitud"),
});

export type Solicitud = z.infer<typeof SolicitudSchema>;

export const SolicitudCardSchema = z.object({
  id: z.string(),
  id_publico: z.string(),
  expediente: ExpedienteRefNestedSolicitudSchema.describe(
    "Datos del expediente asociado",
  ),
  usuario_asignado: UsuarioBaseSchema.describe(
    "Usuario actual asignado a la solicitud",
  ),
  modificado_por: UsuarioBaseSchema.describe(
    "Último usuario que modificó la solicitud",
  ),
  creado_por: UsuarioBaseSchema.describe("Usuario que creó la solicitud"),
  estado: EstadoSolicitudSchema.describe("Estado actual de la solicitud"),
  finalizado: z.boolean().describe("Indica si la solicitud fue finalizada"),
  fecha_creacion: z.string().describe("Fecha de creación de la solicitud"),
  fecha_actualizacion: z.string().describe("Última fecha de modificación"),
  fecha_limite: z
    .string()
    .nullable()
    .describe("Fecha límite para completar la solicitud"),
  fecha_cierre: z.string().nullable().describe("Fecha de cierre definitiva"),

  anexos: z
    .array(ArchivoAnexoSchema)
    .describe("Archivos anexados directamente a la solicitud"),

  usuarios_adjuntados: z
    .array(UsuarioAdjuntadoSchema)
    .describe("Usuarios vinculados o participantes en la solicitud"),

  comentarios: z
    .array(ComentarioSolicitudNestedSchema)
    .describe("Comentarios realizados sobre la solicitud"),
});

export type SolicitudCard = z.infer<typeof SolicitudCardSchema>;

export const ExpedienteArchivoAnexoSchema = z.object({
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
  anexos: z.array(ExpedienteArchivoAnexoSchema),
  observaciones: z.string().nullable().or(z.literal("")),
  solicitud: SolicitudSchema.nullable().optional(),
  creado_por: UsuarioBaseSchema,
  modificado_por: UsuarioBaseSchema.nullable(),
  fecha_creacion: z.string(),
  fecha_actualizacion: z.string(),
});

// --- Tipos Derivados ---
export type Expediente = z.infer<typeof ExpedienteSchema>;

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
