import { z } from "zod";

// =================================================================
// 1. AUTH & LOGIN (Sin 'cargo')
// =================================================================

export const LoginFormDataSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const LoginResponseUserSchema = z.object({
  user_id: z.number(),
  username: z.string(),
  fullname: z.string(),
  rol: z.string(),
  email: z.email(),
  // ❌ ELIMINADO: cargo: z.string(), (Según tu views.py)
});

export const LoginResponseSchema = z.object({
  refresh: z.string(),
  access: z.string(),
  user: LoginResponseUserSchema,
});

// =================================================================
// 2. USUARIO Y PERFIL (ME VIEW)
// =================================================================

export const UserPerfilSchema = z.object({
  id: z.number(),
  // ❌ ELIMINADO: cargo: z.string(),
  area: z
    .object({
      // Generalmente el serializador anidado devuelve un objeto, no string
      id: z.number(),
      nombre: z.string(),
      slug: z.string().optional(),
    })
    .or(z.null())
    .optional(),
});

export const UserSchema = z.object({
  id: z.number(),
  username: z.string(),
  fullname: z.string(),
  email: z.string(),
  rol: z.string().nullable().optional(),
  perfil: UserPerfilSchema.nullable().optional(),
  permisos: z.array(z.string()),
});

// =================================================================
// 3. PERFIL USUARIO CRUD (Sin 'cargo')
// =================================================================

export const PerfilUsuarioSchema = z.object({
  jefe: z.number().nullable(),
  // ❌ ELIMINADO: cargo: z.string(),
  user: z.object({
    id: z.number(),
    username: z.string(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
  }),
  area: z
    .object({
      nombre: z.string(),
      descripcion: z.string(),
      slug: z.string(),
    })
    .nullable(),
});

export const PerfilUsuarioListResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(PerfilUsuarioSchema),
});

// =================================================================
// 4. MIS SOLICITUDES (NUEVO - Basado en MisSolicitudesView)
// =================================================================

// Define aquí la forma básica de una solicitud en el resumen
// (Basado en lo que devuelve ResumenSolicitudSerializer)
export const ResumenSolicitudSchema = z.object({
  id: z.number(),
  codigo: z.string(),
  asunto: z.string(),
  estado: z.string(),
  fecha_creacion: z.string(),
  // Agrega otros campos que devuelva tu ResumenSolicitudSerializer
});

export const DetalleSolicitudesSchema = z.object({
  cantidad: z.number(),
  detalle: z.array(ResumenSolicitudSchema),
});

export const MisSolicitudesResponseSchema = z.object({
  solicitudes_adjuntadas: DetalleSolicitudesSchema,
  solicitud_asignado: DetalleSolicitudesSchema,
});

// =================================================================
// TIPOS INFERIDOS
// =================================================================

export type LoginUserData = z.infer<typeof LoginResponseUserSchema>;
export type LoginFormDataType = z.infer<typeof LoginFormDataSchema>;
export type LoginResponseType = z.infer<typeof LoginResponseSchema>;
export type UserType = z.infer<typeof UserSchema>;
export type PerfilUsuario = z.infer<typeof PerfilUsuarioSchema>;
export type PerfilUsuarioListResponse = z.infer<
  typeof PerfilUsuarioListResponseSchema
>;

// Tipos para el Dashboard
export type ResumenSolicitud = z.infer<typeof ResumenSolicitudSchema>;
export type MisSolicitudesResponse = z.infer<
  typeof MisSolicitudesResponseSchema
>;
