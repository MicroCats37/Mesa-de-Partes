import { AnexoItem } from "@/validations/anexos";

export type AnexoAction = "create" | "update" | "delete" | "none";

export type AnexoPayload = {
  action: Exclude<AnexoAction, "none">;
  descripcion: string;
  id?: string;
  file?: File | null;
};

export function prepareAnexosPayload(
  anexos: AnexoItem[]
): AnexoPayload[] {
  return anexos
    // 1️⃣ Quitamos los que no hacen nada
    .filter(
      (
        a
      ): a is AnexoItem & {
        action: Exclude<AnexoAction, "none">;
      } => a.action !== "none"
    )

    // 2️⃣ Mapeamos al payload que espera el backend
    .map((anexo) => ({
      action: anexo.action,
      descripcion: anexo.descripcion ?? "",
      id: anexo.id ?? undefined,
      file: anexo.file instanceof File ? anexo.file : null,
    }));
}
