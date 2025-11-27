import { ESTADOSFLAT } from "@/lib/data/solicitud/estados";
import { email, z } from "zod";

// Define el enum de estados
export const EstadoSolicitudSchema = z.enum(ESTADOSFLAT);

// Define la estructura anidada para el Expediente (lectura/respuesta)
export const ExpedienteRefNestedSolicitudSchema = z.object({
  id: z.number().describe("ID interno de la base de datos"),

  // Cadenas de Texto (Strings)
  id_publico: z.string().describe("Identificador público del documento"),
  tipo_documento: z.string().describe("Tipo de documento (Ej: SOLICITUD)"),
  dni: z.string().describe("Número de DNI"),
  apellidos: z.string().describe("Apellidos del solicitante"),
  nombres: z.string().describe("Nombres del solicitante"),
  telefono: z.string().describe("Teléfono de contacto"),
  correo: z.string().describe("Correo electrónico"),

  // Ubicación
  departamento: z.string().describe("Departamento"),
  provincia: z.string().describe("Provincia"),
  distrito: z.string().describe("Distrito"),
});

export const UsuarioNestedSolicitudSchema = z.object({
  id: z.number().int().positive(),
  username: z.string(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  email: z.string().optional(),
});

export const SolicitudSchema = z.object({
  id: z.number().int().positive(),
  expediente: ExpedienteRefNestedSolicitudSchema,
  usuario_asignado: UsuarioNestedSolicitudSchema,
  estado: EstadoSolicitudSchema,
  finalizado: z.boolean(),
  fecha_creacion: z
    .string()
    .describe("Fecha Creacion para completar la solicitud "),
  fecha_actualizacion: z
    .string()
    .describe("Fecha Actualizacion para completar la solicitud "),
  fecha_limite: z
    .string()
    .describe("Fecha límite para completar la solicitud ")
    .nullable()
    .optional(),
  fecha_cierre: z
    .string()
    .describe("Fecha de cierre para completar la solicitud ")
    .nullable()
    .optional(),
});

export const SolicitudFormDataSchema = z.object({
  estado: EstadoSolicitudSchema,
  finalizado: z.boolean(),
  fecha_cierre: z
    .string()
    .describe("Fecha límite para completar la solicitud ")
    .nullable(),
  expediente: z
    .number()
    .int()
    .positive("El ID del expediente debe ser un entero positivo."),
  usuario_asignado: z
    .number()
    .int()
    .positive("El ID del usuario asignado debe ser un entero positivo."),
});

export const SolicitudFormCreateSchema = z.object({
  expediente: z.number().int().positive("Seleccione un expediente"),
  usuario_asignado: z.number().int().positive("Seleccione un usuario asignado"),
  estado: EstadoSolicitudSchema.default("PENDIENTE"),
});

export const SolicitudFormUpdateSchema = z.object({
  usuario_asignado: z.number().optional(),
  estado: EstadoSolicitudSchema.optional(),
  finalizado: z.boolean().optional(),
});

export type SolicitudFormData = z.infer<typeof SolicitudFormDataSchema>;
export type ExpedienteRefNestedSolicitud = z.infer<
  typeof ExpedienteRefNestedSolicitudSchema
>;
export type UsuarioNestedSolicitud = z.infer<
  typeof UsuarioNestedSolicitudSchema
>;
export type Solicitud = z.infer<typeof SolicitudSchema>;
export type EstadoSolicitud = z.infer<typeof EstadoSolicitudSchema>;
export type SolicitudCreate = z.infer<typeof SolicitudFormCreateSchema>;
export type SolicitudUpdate = z.infer<typeof SolicitudFormUpdateSchema>;
