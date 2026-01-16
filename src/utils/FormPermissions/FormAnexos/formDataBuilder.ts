
// 1. Definimos la Interfaz actualizada con 'action'
export interface AnexoUIItem {
  id?: string;
  descripcion: string;
  file?: File | string | null;
  // CAMBIO: Usamos 'action' en lugar de 'status'
  action: "create" | "update" | "delete" | "none";
}

/**
 * Construye el FormData para una lista de anexos basada en acciones (Create, Update, Delete)
 */
export function buildAnexosFormData(
  formData: FormData,
  anexos: AnexoUIItem[],
  parentKey = "anexos"
) {
  // Filtramos los que tengan action='none', ya que el backend no necesita saber de ellos
  const anexosAProcesar = anexos.filter((a) => a.action !== "none");

  anexosAProcesar.forEach((anexo, index) => {
    // Prefijo para agrupar datos, ej: anexos[0][action]
    const keyPrefix = `${parentKey}[${index}]`;

    // 1. Mandamos la Acción (Requerido siempre)
    formData.append(`${keyPrefix}[action]`, anexo.action);

    // 2. Mandamos la Descripción (Requerido siempre por tu Pydantic)
    formData.append(`${keyPrefix}[description]`, anexo.descripcion);

    // 3. Mandamos el ID (Requerido para update/delete)
    if (anexo.id) {
      formData.append(`${keyPrefix}[id]`, String(anexo.id));
    }

    // 4. Mandamos el Archivo (Solo para 'create' o si se actualiza archivo en 'update')
    if (anexo.action === "create" && anexo.file instanceof File) {
      formData.append(`${keyPrefix}[file]`, anexo.file);
    }
    
    // Si tu backend soporta cambiar el archivo en un 'update', agrégalo aquí también:
    // if (anexo.action === "update" && anexo.file instanceof File) { ... }
  });
}