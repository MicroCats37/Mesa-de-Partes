export type RolInterno = "MESA_DE_PARTES" | "SUPERVISOR" | "AREA_ENCARGADA";

export type EstadoBaseConfig = {
  label: string;
  roles: RolInterno[];
  editable_by: RolInterno[]; // Roles que pueden usar PATCH / PUT
  view_by: RolInterno[]; // Roles que pueden ver el estado
  description: string; // Descripción funcional del estado
};

export const ESTADOS_BASE: Record<string, EstadoBaseConfig> = {
  // 1. ESTADO DE INICIO Y GESTIÓN INTERNA DE MESA DE PARTES (MP)
  EN_GESTION_MP: {
    label: "En Gestión (Mesa de Partes)",
    roles: ["MESA_DE_PARTES"],
    editable_by: ["MESA_DE_PARTES", "SUPERVISOR"],
    view_by: ["MESA_DE_PARTES"],
    description:
      "Solicitud creada y en proceso de revisión administrativa, asignación de área o corrección de datos por parte de Recepción.",
  },

  // 2. ESTADOS DE TRANSICIÓN Y DEVOLUCIÓN ADMINISTRATIVA
  REENVIO_MP: {
    label: "Reenvío a Mesa de Partes",
    roles: ["MESA_DE_PARTES", "SUPERVISOR", "AREA_ENCARGADA"],
    editable_by: ["MESA_DE_PARTES"],
    view_by: ["SUPERVISOR", "AREA_ENCARGADA"],
    description:
      "Devuelto a Mesa de Partes por error administrativo (área incorrecta, asignación). Requiere corrección y reenvío.",
  },

  ENVIADO_A_AREA: {
    label: "Enviado a Área Encargada",
    roles: ["MESA_DE_PARTES", "SUPERVISOR", "AREA_ENCARGADA"],
    editable_by: ["SUPERVISOR", "AREA_ENCARGADA"],
    view_by: ["SUPERVISOR", "AREA_ENCARGADA", "MESA_DE_PARTES"],
    description:
      "Enviada a la Unidad de Ejecución para su gestión de fondo o validación.",
  },

  // 3. ESTADOS DE GESTIÓN EN EL ÁREA ENCARGADA
  EN_TRAMITE_AREA: {
    label: "En Trámite (Área)",
    roles: ["AREA_ENCARGADA"],
    editable_by: ["AREA_ENCARGADA"],
    view_by: ["AREA_ENCARGADA"],
    description:
      "El Área Encargada está procesando o revisando la solicitud para su resolución.",
  },

  CERRADO: {
    label: "Cerrado",
    roles: ["AREA_ENCARGADA"],
    editable_by: [], // 🔒 NO editable
    view_by: ["AREA_ENCARGADA"],
    description: "Proceso finalizado y archivado.",
  },
};

// Mapeo de roles de la cookie a roles internos (Mantiene el mismo mapeo)
export const ROL_MAPPING: Record<string, string> = {
  "Recepcion Mesa de Partes": "MESA_DE_PARTES",
  "Supervisor Mesa de Partes": "SUPERVISOR",
  "Encargado de Área": "AREA_ENCARGADA",
};

/**
 * @description Obtiene la lista de estados en los que el rol especificado tiene permiso para editar.
 * @param rolCookie El rol del usuario obtenido de la cookie (Ej: 'Recepcion Mesa de Partes')
 * @returns Una lista de strings con los códigos de estado editables (Ej: ['EN_GESTION_MP', 'REENVIO_MP'])
 */
export function getEstadosEditablesPorRol(rolCookie: string): string[] {
  const rolInterno = ROL_MAPPING[rolCookie];

  if (!rolInterno) {
    console.error(`Rol de cookie no reconocido: ${rolCookie}`);
    return [];
  }

  // Filtrar ESTADOS_BASE donde 'editable_by' incluya el rol interno
  return Object.entries(ESTADOS_BASE)
    .filter(([_, config]) =>
      config.editable_by.includes(rolInterno as RolInterno),
    )
    .map(([key, _]) => key); // Devolver solo las claves de estado
}

export function getEstadosVisiblesPorRol(rolCookie: string): string[] {
  const rolInterno = ROL_MAPPING[rolCookie];

  if (!rolInterno) {
    console.error(`Rol de cookie no reconocido: ${rolCookie}`);
    return [];
  }

  // Filtrar ESTADOS_BASE donde 'view_by' incluya el rol interno
  return Object.entries(ESTADOS_BASE)
    .filter(([_, config]) => config.view_by.includes(rolInterno as RolInterno))
    .map(([key]) => key); // Devolver solo las claves de estado
}

// Función para obtener estados visibles según el rol del usuario (Mantiene la lógica anterior)
export function getEstadosPorRol(rolCookie: string) {
  const rolInterno: RolInterno =
    (ROL_MAPPING[rolCookie] as RolInterno) || "MESA_DE_PARTES";

  return Object.entries(ESTADOS_BASE)
    .filter(([_, config]) => config.roles.includes(rolInterno))
    .map(([key, config]) => ({
      value: key,
      label: config.label,
    }));
}

export function getEstadoLabel(estado: string): string {
  return ESTADOS_BASE[estado as keyof typeof ESTADOS_BASE]?.label || estado;
}

export const ESTADOSFLAT = Object.keys(ESTADOS_BASE).map((key) => key);
