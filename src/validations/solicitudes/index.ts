import { z } from "zod";
import { ESTADOSFLAT } from "@/lib/data/solicitud/estados";

const MAX_FILE_SIZE = 5000000;
/* -----------------------------------------------------------
   EXPEDIENTE (nested)
----------------------------------------------------------- */
export const UsuarioNestedSolicitudSchema = z.object({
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
  creado_por: UsuarioNestedSolicitudSchema,
  fecha_creacion: z.string().describe("Fecha de creación del expediente"),
});

/* -----------------------------------------------------------
   USUARIO (nested)
----------------------------------------------------------- */


/* -----------------------------------------------------------
   ARCHIVOS ANEXOS DE COMENTARIOS
----------------------------------------------------------- */
export const ComentarioArchivoAnexoSchema = z.object({
  id: z.string().describe("ID del archivo"),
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
  id: z.string().describe("ID del comentario"),
  solicitud: z.string().describe("ID del comentario"),
  usuario: UsuarioNestedSolicitudSchema.describe(
    "Usuario que hizo el comentario",
  ),
  texto: z.string().describe("Contenido del comentario"),
  fecha_creacion: z.string().describe("Fecha en que se creó el comentario"),
  anexos: z
    .array(ComentarioArchivoAnexoSchema)
    .describe("Archivos anexados al comentario"),
  parent: z
    .string()
    .nullable()
    .optional()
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
  id: z.string(),
  id_publico: z.string(),
  usuario_asignado: UsuarioNestedSolicitudSchema.describe(
    "Usuario actual asignado a la solicitud",
  ),
  modificado_por: UsuarioNestedSolicitudSchema.describe(
    "Último usuario que modificó la solicitud",
  ),
  creado_por: UsuarioNestedSolicitudSchema.describe(
    "Usuario que creó la solicitud",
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

  anexos: z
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

export const SolicitudCardSchema = z.object({
  id: z.string(),
  id_publico: z.string(),
  expediente: ExpedienteRefNestedSolicitudSchema.describe(
    "Datos del expediente asociado",
  ),
  usuario_asignado: UsuarioNestedSolicitudSchema.describe(
    "Usuario actual asignado a la solicitud",
  ),
  modificado_por: UsuarioNestedSolicitudSchema.describe(
    "Último usuario que modificó la solicitud",
  ),
  creado_por: UsuarioNestedSolicitudSchema.describe(
    "Usuario que creó la solicitud",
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

  anexos: z
    .array(EvidenciaAnexadaSchema)
    .describe("Archivos anexados directamente a la solicitud"),

  usuarios_adjuntados: z
    .array(UsuarioAdjuntadoSchema)
    .describe("Usuarios vinculados o participantes en la solicitud"),

  comentarios: z
    .array(ComentarioSolicitudNestedSchema)
    .describe("Comentarios realizados sobre la solicitud"),
});

export type SolicitudCard = z.infer<typeof SolicitudCardSchema>;
/* -----------------------------------------------------------
   FORM CREATE (POST)
----------------------------------------------------------- */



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

export const SolicitudBaseSchema = z.object({
  // Relaciones
  expediente: z.string().default("").optional(), // ID del expediente asociado
  usuario_asignado: z.number().nullable().default(null).optional(),
  usuarios_adjuntados: z.array(z.number()).default([]).optional(),
  estado: z.enum(ESTADOSFLAT).default("EN_GESTION_MP").optional(),
  finalizado: z.boolean().default(false).optional(),
  anexos: z.array(z.any()).default([]).optional(), 
});

// B. SCHEMA FORM: Extiende la base y agrega VALIDACIONES REALES.
export const SolicitudFormSchema = SolicitudBaseSchema.superRefine((data, ctx) => {
  // Ejemplo: Si está finalizado, debe tener evidencia (regla de tu backend)
  if (data.finalizado && data.anexos && data.anexos.filter(a => a.action !== 'delete').length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "No puede finalizar sin adjuntar evidencia.",
      path: ["anexos"],
    });
  }
  
  if (data.usuario_asignado === null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Debe seleccionar un usuario asignado.",
      path: ["usuario_asignado"],
    });
  }
});

export type SolicitudFormData = z.infer<typeof SolicitudFormSchema>;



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
  usuario: UsuarioNestedSolicitudSchema,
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
  archivo_anexo: ArchivoComentarioFormSchema,
  descripcion: z.string().min(1, "Describa el documento").max(255),
});

// 5. Esquema principal para la creación de un comentario
export const ComentarioFormCreateSchema = z.object({
  texto: z
    .string()
    .min(1, "El comentario no puede estar vacío.")
    .max(1000, "El comentario es demasiado largo."),
  
  // CAMBIO: Usamos z.any() o un schema relajado para la UI, 
  // igual que haces en SolicitudFormSchema.
  anexos: z.array(z.any()).default([]).optional(), 
  
  parent: z
    .string()
    .optional()
    .describe("ID del comentario padre"),
});

export type ComentarioCreate = z.infer<typeof ComentarioFormCreateSchema>;

export type Comentario = z.infer<typeof ComentarioSchema>;
