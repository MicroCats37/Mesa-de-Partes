import { z } from "zod";
import { ESTADOSFLAT } from "@/lib/data/solicitud/estados";
import { ArchivoAnexoSchema, ArchivoSchema } from "../anexos";
import { UsuarioBaseSchema } from "../usuario";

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
    .nullish()
    .transform((val) => val ?? null)
    .describe("Comentario padre en caso de respuesta"),
});

/* -----------------------------------------------------------
   EVIDENCIA ANEXADA A LA SOLICITUD
----------------------------------------------------------- */
export const EvidenciaAnexadaSchema = z.object({
  id: z.string(),
  archivo_anexo: z.string(),
  descripcion: z.string(),
  fecha_creacion: z
    .string()
    .describe("Fecha límite para completar la solicitud "),
});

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
  ).optional(),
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

// 1. Esquema para los archivos adjuntos dentro de un comentario (estructura de la API)
export const ComentarioArchivoAnexadoSchema = z.object({
  id: z.string().describe("ID del archivo de comentario"),
  archivo_anexo: z.string().url().describe("URL del archivo anexado"),
  descripcion: z.string().describe("Descripción del archivo"),
  fecha_creacion: z.string(),
});

// 2. Esquema para un comentario (estructura de la API)
// Nota: 'usuario' debería usar el mismo schema nested que usaste en Solicitud
export const ComentarioSchema = z.object({
  id: z.string().describe("ID del comentario"),
  // Asegúrate de que este schema esté importado/definido
  solicitud: z.string().describe("ID del comentario"),
  usuario: UsuarioBaseSchema,
  texto: z.string().describe("Contenido del comentario"),
  fecha_creacion: z.string(),
  anexos: z.array(z.any()).default([]),
  parent: z
    .string()
    .nullable()
    .describe("ID del comentario padre si es una respuesta"),
});

/* -----------------------------------------------------------\
   COMENTARIOS (Formulario para CREACIÓN)
----------------------------------------------------------- */

// 3. Esquema para el objeto File, incluyendo validación de Archivo

// 4. Esquema para un archivo adjunto dentro del formulario de comentario
export const ComentarioArchivoAnexoFormSchema = z.object({
  archivo_anexo: ArchivoSchema,
  descripcion: z.string().min(1, "Describa el documento").max(255),
});

// 5. Esquema principal para la creación de un comentario

export type ComentarioType = z.infer<typeof ComentarioSchema>;
