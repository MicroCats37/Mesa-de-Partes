// Validaciones que espejo el backend Django
export const expedienteValidations = {
  dni: (dni: string, tipo_persona: string) => {
    if (!dni.match(/^\d+$/)) {
      return "El DNI/RUC debe contener solo números";
    }
    if (tipo_persona === "NATURAL" && dni.length !== 8) {
      return "El DNI debe tener exactamente 8 dígitos";
    }
    if (tipo_persona === "JURIDICA" && dni.length !== 11) {
      return "El RUC debe tener exactamente 11 dígitos";
    }
    return null;
  },

  telefono: (telefono: string) => {
    if (!telefono.match(/^\d+$/)) {
      return "El teléfono debe contener solo números";
    }
    if (telefono.length < 7 || telefono.length > 9) {
      return "El teléfono debe tener entre 7 y 9 dígitos";
    }
    return null;
  },

  numero_documento: (numero: string) => {
    if (numero.length < 3) {
      return "El número de documento debe tener al menos 3 caracteres";
    }
    if (!numero.match(/^[A-Za-z0-9\-_/\.]+$/)) {
      return "Solo se permiten letras, números y - _ / . en este campo";
    }
    return null;
  },

  email: (email: string) => {
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return "El correo no es válido";
    }
    return null;
  },

  archivo_principal: (file: File | null | string, isEdit = false) => {
    // Si es string (archivo existente en edición)
    if (typeof file === "string" && file) return null;

    // Si es null
    if (!file) {
      return isEdit ? null : "El archivo es obligatorio";
    }

    // Si es un File
    if (file instanceof File) {
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        return "El archivo no debe exceder 10MB";
      }
      if (file.type !== "application/pdf") {
        return "Solo se aceptan archivos PDF";
      }
    }
    console.log("archivo_principal validation passed for file:", file);
    return null;
  },
};
