import { describe } from "node:test";
import { z } from "zod";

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
  cargo: z.string(),
});

export const LoginResponseSchema = z.object({
  refresh: z.string(),
  access: z.string(),
  user: LoginResponseUserSchema,
});

export const UserPerfilSchema = z.object({
  id: z.number(),
  cargo: z.string(),
  area: z.string(),
});

export const UserSchema = z.object({
  id: z.number(),
  username: z.string(),
  fullname: z.string(),
  email: z.string(),
  rol: z.string(),
  perfil: UserPerfilSchema,
  permisos: z.array(z.string()),
});

export type LoginUserData = z.infer<typeof LoginResponseUserSchema>;
export type LoginFormDataType = z.infer<typeof LoginFormDataSchema>;
export type LoginResponseType = z.infer<typeof LoginResponseSchema>;
export type UserType = z.infer<typeof UserSchema>;

export const PerfilUsuarioSchema = z.object({
  id: z.number(),
  jefe: z.number().nullable(),
  cargo: z.string(),
  user: z.object({
    // ✅ Cambiar 'usuario' por 'user'
    id: z.number(),
    username: z.string(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
  }),
  area: z
    .object({
      id: z.number(),
      nombre: z.string(),
      descripcion: z.string(),
    })
    .nullable(),
});

export const PerfilUsuarioListResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(PerfilUsuarioSchema),
});

export type PerfilUsuario = z.infer<typeof PerfilUsuarioSchema>;
export type PerfilUsuarioListResponse = z.infer<
  typeof PerfilUsuarioListResponseSchema
>;
