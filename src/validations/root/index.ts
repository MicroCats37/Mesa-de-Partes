
import { z } from 'zod';

export type TokenizedPayload<T> = {
  [K in keyof T]: T[K] extends File 
    ? string              // Si era File, ahora es string (el token)
    : T[K] extends File[] 
    ? string[]            // Si era array de Files, ahora es array de strings
    : T[K] extends object 
    ? TokenizedPayload<T[K]> // Si es objeto anidado, entra recursivamente
    : T[K];               // Lo demás queda igual
};


// 1. Definimos el esquema de forma que pueda llamarse a sí mismo (recursividad)
type Tokenized = string | number | boolean | null | { [key: string]: Tokenized } | Tokenized[];

export const TokenizedPayloadSchema: z.ZodType<Tokenized> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(TokenizedPayloadSchema),
    z.record(z.string(), TokenizedPayloadSchema) 
  ])
);


export const createRootSchema = <T extends z.ZodRawShape>(baseSchema: z.ZodObject<T>) => {
  const tokenizedDataSchema = z.object(
    Object.fromEntries(
      Object.entries(baseSchema.shape).map(([key, value]) => {
        if (key.startsWith('file_')) return [key, z.string()];
        return [key, value];
      })
    )
  );

  return z.object({
    data: z.string(),
  })
  .catchall(z.unknown()) 
  .superRefine((root, ctx) => {
    let parsedData: any;

    try {
      parsedData = JSON.parse(root.data);
      const result = tokenizedDataSchema.safeParse(parsedData);
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          ctx.addIssue({ ...issue, path: ['data', ...issue.path] });
        });
        return;
      }
    } catch (e) {
      // FORMA ACTUALIZADA: Usar el string 'custom' directamente
      ctx.addIssue({ 
        code: 'custom', 
        message: "JSON inválido en 'data'", 
        path: ["data"] 
      });
      return;
    }

    const findFileReferences = (obj: any): string[] => {
      let refs: string[] = [];
      for (const k in obj) {
        const val = obj[k];
        if (typeof val === 'string' && val.startsWith('file_')) {
          refs.push(val);
        } else if (val && typeof val === 'object' && val !== null) {
          refs.push(...findFileReferences(val));
        }
      }
      return refs;
    };

    const references = findFileReferences(parsedData);
    
    references.forEach((ref) => {
      const fileInRoot = (root as Record<string, any>)[ref];

      if (!fileInRoot) {
        ctx.addIssue({
          code: 'custom', // Sin usar z.ZodIssueCode
          message: `Falta el archivo binario para la referencia: ${ref}`,
          path: [ref],
        });
      } else if (!(fileInRoot instanceof File)) {
        ctx.addIssue({
          code: 'custom',
          message: `El campo ${ref} debe ser un archivo (File)`,
          path: [ref],
        });
      }
    });
  });
};