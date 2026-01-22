
export interface AnexoUIItem {
  id?: string | null;
  descripcion: string;
  file?: File | string | null;
  // CAMBIO: Usamos 'action' en lugar de 'status'
  action: "create" | "update" | "delete" | "none";
}

export function prepareAnexosPayload(anexos: AnexoUIItem[]) {
  // 1. Filtrado Lógico: Si no hay acción, no existe para el backend.
  const anexosActivos = anexos.filter((a) => a.action !== "none");

  // 2. Mapeo y Limpieza
  return anexosActivos.map((anexo) => {
    // Estructura base que espera tu Serializer/Pydantic
    const payloadItem: Record<string, any> = {
      action: anexo.action,
      descripcion: anexo.descripcion || "", // Aseguramos string
    };

    // A. Manejo de ID (Solo si existe)
    if (anexo.id) {
      payloadItem.id = anexo.id;
    }

    if (anexo.file instanceof File) {
      payloadItem.file = anexo.file; 
    } else {
      payloadItem.file = null; 
    }

    return payloadItem;
  });
}