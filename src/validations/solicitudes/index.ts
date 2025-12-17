import { z } from "zod";
import { ESTADOSFLAT } from "@/lib/data/solicitud/estados";

const MAX_FILE_SIZE = 5000000;
/* -----------------------------------------------------------
   EXPEDIENTE (nested)
----------------------------------------------------------- */
export const ExpedienteRefNestedSolicitudSchema = z.object({
  id: z.number().describe("ID interno de la base de datos"),

  id_publico: z.string().describe("Identificador público del documento"),
  tipo_documento: z.string().describe("Tipo de documento (Ej: SOLICITUD)"),
  dni: z.string().describe("Número de DNI"),
  apellidos: z.string().describe("Apellidos del solicitante"),
  nombres: z.string().describe("Nombres del solicitante"),
  telefono: z.string().describe("Teléfono de contacto"),
  correo: z.string().describe("Correo electrónico"),

  departamento: z.string().describe("Departamento"),
  provincia: z.string().describe("Provincia"),
  distrito: z.string().describe("Distrito"),
});

/* -----------------------------------------------------------
   USUARIO (nested)
----------------------------------------------------------- */
export const UsuarioNestedSolicitudSchema = z.object({
  id: z.number().int().positive().describe("ID del usuario"),
  username: z.string().describe("Nombre de usuario"),
  first_name: z.string().describe("Nombre real del usuario"),
  last_name: z.string().describe("Apellido del usuario"),
  email: z.string().describe("Correo electrónico"),
});

/* -----------------------------------------------------------
   ARCHIVOS ANEXOS DE COMENTARIOS
----------------------------------------------------------- */
export const ComentarioArchivoAnexoSchema = z.object({
  id: z.number().describe("ID del archivo"),
  archivo_anexo: z.string().describe("URL del archivo adjunto"),
  descripcion: z
    .string()
    .nullable()
    .optional()
    .describe("Descripción del archivo"),
  fecha_creacion: z.string().describe("Fecha de subida del archivo"),
});

/* -----------------------------------------------------------
   COMENTARIOS
----------------------------------------------------------- */
export const ComentarioSolicitudNestedSchema = z.object({
  id: z.number().describe("ID del comentario"),
  solicitud: z.number().describe("ID del comentario"),
  usuario: UsuarioNestedSolicitudSchema.describe(
    "Usuario que hizo el comentario",
  ),
  texto: z.string().describe("Contenido del comentario"),
  fecha_creacion: z.string().describe("Fecha en que se creó el comentario"),
  archivos_anexados: z
    .array(ComentarioArchivoAnexoSchema)
    .describe("Archivos anexados al comentario"),
  parent: z
    .number()
    .nullable()
    .optional()
    .describe("Comentario padre en caso de respuesta"),
});

/* -----------------------------------------------------------
   EVIDENCIA ANEXADA A LA SOLICITUD
----------------------------------------------------------- */
export const EvidenciaAnexadaSchema = z.object({
  id: z.number().describe("ID del archivo de evidencia"),
  solicitud: z.number().describe("ID de la solicitud asociada"),
  archivo_anexo: z.string().describe("URL del archivo adjunto"),
  descripcion: z
    .string()
    .nullable()
    .optional()
    .describe("Descripción del archivo"),
  fecha_creacion: z.string().describe("Fecha de subida"),
});

/* -----------------------------------------------------------
   USUARIOS ADJUNTADOS
----------------------------------------------------------- */
export const UsuarioAdjuntadoSchema = z.object({
  id: z.number().describe("ID interno del registro"),
  solicitud: z.number().describe("ID de la solicitud asociada"),
  usuario: UsuarioNestedSolicitudSchema.describe("Datos del usuario adjuntado"),
});

/* -----------------------------------------------------------
   ENUM ESTADO
----------------------------------------------------------- */
export const EstadoSolicitudSchema = z.enum(ESTADOSFLAT);

/* -----------------------------------------------------------
   SCHEMA PRINCIPAL DEL GET
----------------------------------------------------------- */
export const SolicitudSchema = z.object({
  id: z.number().describe("ID de la solicitud"),

  expediente: ExpedienteRefNestedSolicitudSchema.describe(
    "Datos del expediente asociado",
  ),

  usuario_asignado: UsuarioNestedSolicitudSchema.describe(
    "Usuario actual asignado a la solicitud",
  ),
  modificado_por: UsuarioNestedSolicitudSchema.describe(
    "Último usuario que modificó la solicitud",
  ),

  estado: EstadoSolicitudSchema.describe("Estado actual de la solicitud"),
  finalizado: z.boolean().describe("Indica si la solicitud fue finalizada"),

  fecha_creacion: z.string().describe("Fecha de creación de la solicitud"),
  fecha_actualizacion: z.string().describe("Última fecha de modificación"),
  fecha_limite: z
    .string()
    .nullable()
    .describe("Fecha límite para completar la solicitud"),
  fecha_cierre: z.string().nullable().describe("Fecha de cierre definitiva"),

  evidencia_anexada: z
    .array(EvidenciaAnexadaSchema)
    .describe("Archivos anexados directamente a la solicitud"),

  usuarios_adjuntados: z
    .array(UsuarioAdjuntadoSchema)
    .describe("Usuarios vinculados o participantes en la solicitud"),

  comentarios: z
    .array(ComentarioSolicitudNestedSchema)
    .describe("Comentarios realizados sobre la solicitud"),
});

export type Solicitud = z.infer<typeof SolicitudSchema>;

/* -----------------------------------------------------------
   FORM CREATE (POST)
----------------------------------------------------------- */
export const SolicitudFormCreateSchema = z.object({
  expediente: z
    .number()
    .int()
    .positive("Seleccione un expediente")
    .describe("ID del expediente"),
  usuario_asignado: z
    .number()
    .int()
    .positive("Seleccione un usuario")
    .describe("ID del usuario asignado"),
  estado:
    EstadoSolicitudSchema.default("EN_GESTION_MP").describe("Estado inicial"),
  usuarios_adjuntados: z
    .array(z.number())
    .optional()
    .describe("Usuarios participantes adicionales"),
});

export type SolicitudCreate = z.infer<typeof SolicitudFormCreateSchema>;

/* -----------------------------------------------------------
   FORM UPDATE (PATCH/PUT)
----------------------------------------------------------- */
export const ArchivoAnexoFormSchema = z
  .custom<File>((val) => val instanceof File, {
    message: "Se espera un objeto de Archivo (File).",
  })
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    `El tamaño máximo del archivo es ${MAX_FILE_SIZE / 1000000}MB.`,
  );

export const SolicitudArchivoAnexoFormSchema = z.object({
  archivo_anexo: ArchivoAnexoFormSchema,
  descripcion: z.string().min(1, "Describa el documento"),
});

export const SolicitudFormUpdateSchema = z.object({
  usuario_asignado: z.number().optional().describe("Nuevo usuario asignado"),
  estado: EstadoSolicitudSchema.optional().describe("Estado actualizado"),
  finalizado: z
    .boolean()
    .optional()
    .describe("Marca si la solicitud fue finalizada"),
  usuarios_adjuntados: z
    .array(z.number())
    .optional()
    .describe("Actualización de usuarios adjuntados"),
  evidencia_anexada: z
    .array(SolicitudArchivoAnexoFormSchema)
    .optional()
    .describe("Adjunta Archivos de evidencia para finalizar Solicitud"),
});

export type SolicitudUpdate = z.infer<typeof SolicitudFormUpdateSchema>;

// 1. Esquema para los archivos adjuntos dentro de un comentario (estructura de la API)
export const ComentarioArchivoAnexadoSchema = z.object({
  id: z.number().describe("ID del archivo de comentario"),
  archivo_anexo: z.string().url().describe("URL del archivo anexado"),
  descripcion: z.string().describe("Descripción del archivo"),
  fecha_creacion: z.string().datetime(),
});

// 2. Esquema para un comentario (estructura de la API)
// Nota: 'usuario' debería usar el mismo schema nested que usaste en Solicitud
export const ComentarioSchema = z.object({
  id: z.number().describe("ID del comentario"),
  // Asegúrate de que este schema esté importado/definido
  solicitud: z.number().describe("ID del comentario"),
  usuario: UsuarioNestedSolicitudSchema,
  texto: z.string().describe("Contenido del comentario"),
  fecha_creacion: z.string().datetime(),
  archivos_anexados: z.array(ComentarioArchivoAnexadoSchema),
  parent: z
    .number()
    .nullable()
    .describe("ID del comentario padre si es una respuesta"),
});

/* -----------------------------------------------------------\
   COMENTARIOS (Formulario para CREACIÓN)
----------------------------------------------------------- */

// 3. Esquema para el objeto File, incluyendo validación de Archivo
export const ArchivoComentarioFormSchema = z
  .custom<File>((val) => val instanceof File, {
    message: "Se espera un objeto de Archivo (File).",
  })
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    `El tamaño máximo del archivo es ${MAX_FILE_SIZE / 1000000}MB.`,
  );

// 4. Esquema para un archivo adjunto dentro del formulario de comentario
export const ComentarioArchivoAnexoFormSchema = z.object({
  archivo: ArchivoComentarioFormSchema,
  descripcion: z.string().min(1, "Describa el documento").max(255),
});

// 5. Esquema principal para la creación de un comentario
export const ComentarioFormCreateSchema = z.object({
  texto: z
    .string()
    .min(1, "El comentario no puede estar vacío.")
    .max(1000, "El comentario es demasiado largo."),
  archivos_anexados: z
    .array(ComentarioArchivoAnexoFormSchema)
    .optional()
    .describe("Archivos adjuntos para el comentario"),
  parent: z
    .number()
    .optional()
    .describe("ID del comentario padre si es una respuesta"),
});

export type ComentarioCreate = z.infer<typeof ComentarioFormCreateSchema>;
export type Comentario = z.infer<typeof ComentarioSchema>;
