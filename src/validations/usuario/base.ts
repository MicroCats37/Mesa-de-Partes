import z from "zod";

export const UsuarioBaseSchema = z.object({
  id: z.number().int().positive(),
  username: z.string(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  email: z.string(),
  area: z.object({
    nombre: z.string(),
    descripcion: z.string(),
    slug: z.string(),
  }),
  roles: z.array(z.string()),
});
