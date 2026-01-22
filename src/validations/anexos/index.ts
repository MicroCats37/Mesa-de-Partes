import z from "zod";

export const AnexoUISchema = z
  .object({
    // 1. SEMÁNTICA BACKEND: Usamos tus verbos exactos
    // 'none' es el estado "quieto" (existente sin cambios)
    action: z.enum(["create", "update", "delete", "none"]).default("create"),
    // ID: Opcional para 'create', Obligatorio para 'update'/'delete'
    id: z.string().optional().nullable(),

    descripcion: z.string().min(1, "La descripción es requerida.").default(""),

    file: z
      .union([z.instanceof(File), z.string(), z.null()])
      .optional()
      .nullable(),

    
  })
  .superRefine((data, ctx) => {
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

export type AnexoItem = z.infer<typeof AnexoUISchema>;

const MAX_FILE_SIZE = 5000000; // 5MB

// Tu validación estricta original
export const ArchivoSchema = z
  .custom<File>((val) => val instanceof File, {
    message: "Se espera un objeto de Archivo (File).",
  })
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    `El tamaño máximo del archivo es ${MAX_FILE_SIZE / 1000000}MB.`,
  );

export const ExpedienteArchivoAnexoFormSchema = z.object({
  archivo_anexo: ArchivoSchema,
  descripcion: z.string().min(1, "Describa el documento"),
});

export const ArchivoAnexoSchema = z.object({
  id: z.string().describe("ID del archivo"),
  archivo_anexo: z.string().describe("URL del archivo adjunto"),
  descripcion: z
    .string()
    .nullable()
    .optional()
    .describe("Descripción del archivo"),
  fecha_creacion: z.string().describe("Fecha de subida del archivo"),
});