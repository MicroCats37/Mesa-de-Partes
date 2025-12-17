export const solicitudValidations = {
  estado: (estado: string) => {
    const estadosValidos = [
      "EN_GESTION_MP",
      "EN_PROCESO",
      "COMPLETADA",
      "RECHAZADA",
    ];
    if (!estadosValidos.includes(estado)) {
      return "Estado no válido";
    }
    return null;
  },

  usuario_asignado: (usuarioId: string | number) => {
    if (!usuarioId) {
      return "Debe asignar un usuario";
    }
    return null;
  },

  expediente: (expedienteId: string | number) => {
    if (!expedienteId) {
      return "Debe seleccionar un expediente";
    }
    return null;
  },
};
