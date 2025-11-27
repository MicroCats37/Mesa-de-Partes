// src/utils/payloadBuilder.ts

/**
 * Verifica si un valor es una instancia de File o Blob (datos binarios de archivo).
 */
function isFile(value: unknown): boolean {
  // Verificación robusta para entornos de navegador y node
  return (
    (typeof File !== "undefined" && value instanceof File) ||
    (typeof Blob !== "undefined" && value instanceof Blob)
  );
}

/**
 * Detecta si el objeto de variables contiene al menos un objeto File.
 */
function hasFile(data: unknown): boolean {
  if (data === null || typeof data !== "object") {
    return false;
  }

  // Recorre los valores del objeto (primer nivel)
  return Object.values(data).some((value) => {
    if (isFile(value)) return true; // Archivo simple

    // Array de archivos (ej. input multiple)
    if (Array.isArray(value) && value.some((item) => isFile(item))) return true;

    return false;
  });
}

/**
 * Prepara el payload (body) para Axios.
 * - Si hay archivos, retorna un objeto FormData.
 * - Si no hay archivos, retorna el objeto crudo (Axios lo serializará a JSON).
 */
export function buildPayload(
  data: unknown,
  method: string,
): FormData | unknown {
  // Solo aplica para métodos que envían cuerpo (POST, PUT, PATCH)
  if (!data || !["POST", "PUT", "PATCH"].includes(method.toUpperCase())) {
    return undefined;
  }

  // Si se detectan archivos, construimos el FormData
  if (hasFile(data)) {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (isFile(value)) {
          // Adjunta el archivo binario directamente
          formData.append(key, value as File);
        } else if (Array.isArray(value)) {
          // Maneja arrays
          value.forEach((item) => {
            // Serializa elementos que no son archivo a string
            formData.append(key, isFile(item) ? item : String(item));
          });
        } else if (typeof value === "object" && value !== null) {
          // Para objetos anidados (data JSON dentro del FormData)
          formData.append(key, JSON.stringify(value));
        } else {
          // Campos de texto simples
          formData.append(key, String(value));
        }
      }
    });

    return formData;
  }

  // Si no hay archivos, retorna el objeto JS crudo para que Axios lo envíe como JSON
  return data;
}
