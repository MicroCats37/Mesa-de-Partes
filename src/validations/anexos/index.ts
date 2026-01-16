// schemas/anexos.ts
import { z } from "zod";

// 1. Esquema para la Metadata (Lo que va dentro del JSON string)
// Esto es el espejo EXACTO de tu 'AnexoActionSchema' de Pydantic
export const AnexoMetadataSchema = z.object({
  action: z.enum(["create", "update", "delete"]),
  id: z.number().nullable().optional(), // Puede ser null si es nuevo
  description: z.string().min(1, "La descripción es obligatoria").trim(),
}).superRefine((data, ctx) => {
  // Validación cruzada igual que en Pydantic
  if ((data.action === "update" || data.action === "delete") && !data.id) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "El ID es obligatorio para editar o eliminar",
      path: ["id"],
    });
  }
});

// 2. Tipos inferidos para usar en tu componente
export type AnexoMetadata = z.infer<typeof AnexoMetadataSchema>;

// 3. Tipo para el Estado Visual del Componente (Lo que maneja React)
export interface AnexoUIItem {
  id?: number | null;     // ID real de base de datos
  file?: File | null;     // Archivo binario (solo para nuevos o updates de archivo)
  descripcion: string;
  url?: string;           // Para mostrar enlace a archivos viejos
  status: "existing" | "new" | "deleted" | "modified"; // Para saber qué action enviar
}