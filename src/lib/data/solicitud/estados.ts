export type RolInterno =
  | "MESA_DE_PARTES"
  | "SUPERVISOR"
  | "AREA_ENCARGADA"
  | "CREADOR_DE_FLUJOS";

// =============================================================================
// 🛠️ CONFIGURACIÓN DE ADMINS / SUPERUSUARIOS
// =============================================================================
// Definimos esto aquí. Si algún día quieres que el CREADOR_DE_FLUJOS deje de tener
// acceso a todo, simplemente dejas este array vacío: []
const GLOBAL_ADMINS: RolInterno[] = ["CREADOR_DE_FLUJOS"];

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
    roles: ["MESA_DE_PARTES", ...GLOBAL_ADMINS],
    editable_by: ["MESA_DE_PARTES", "SUPERVISOR", ...GLOBAL_ADMINS],
    view_by: ["MESA_DE_PARTES", ...GLOBAL_ADMINS],
    description:
      "Solicitud creada y en proceso de revisión administrativa, asignación de área o corrección de datos por parte de Recepción.",
  },

  // 2. ESTADOS DE TRANSICIÓN Y DEVOLUCIÓN ADMINISTRATIVA
  REENVIO_MP: {
    label: "Reenvío a Mesa de Partes",
    roles: ["MESA_DE_PARTES", "SUPERVISOR", "AREA_ENCARGADA", ...GLOBAL_ADMINS],
    editable_by: ["MESA_DE_PARTES", ...GLOBAL_ADMINS],
    view_by: ["SUPERVISOR", "AREA_ENCARGADA", ...GLOBAL_ADMINS],
    description:
      "Devuelto a Mesa de Partes por error administrativo (área incorrecta, asignación). Requiere corrección y reenvío.",
  },

  ENVIADO_A_AREA: {
    label: "Enviado a Área Encargada",
    roles: ["MESA_DE_PARTES", "SUPERVISOR", "AREA_ENCARGADA", ...GLOBAL_ADMINS],
    editable_by: ["SUPERVISOR", "AREA_ENCARGADA", ...GLOBAL_ADMINS],
    view_by: [
      "SUPERVISOR",
      "AREA_ENCARGADA",
      "MESA_DE_PARTES",
      ...GLOBAL_ADMINS,
    ],
    description:
      "Enviada a la Unidad de Ejecución para su gestión de fondo o validación.",
  },

  // 3. ESTADOS DE GESTIÓN EN EL ÁREA ENCARGADA
  EN_TRAMITE_AREA: {
    label: "En Trámite (Área)",
    roles: ["AREA_ENCARGADA", ...GLOBAL_ADMINS],
    editable_by: ["AREA_ENCARGADA", ...GLOBAL_ADMINS],
    view_by: ["AREA_ENCARGADA", ...GLOBAL_ADMINS],
    description:
      "El Área Encargada está procesando o revisando la solicitud para su resolución.",
  },

  CERRADO: {
    label: "Cerrado",
    roles: ["AREA_ENCARGADA", ...GLOBAL_ADMINS],
    editable_by: [...GLOBAL_ADMINS], // 🔒 Solo el Admin puede reabrir o editar si es necesario
    view_by: ["AREA_ENCARGADA", ...GLOBAL_ADMINS],
    description: "Proceso finalizado y archivado.",
  },
};

// =============================================================================
// 🔄 MAPEO Y UTILIDADES
// =============================================================================

// Mapeo de roles de la cookie a roles internos
export const ROL_MAPPING: Record<string, string> = {
  "Recepcion Mesa de Partes": "MESA_DE_PARTES",
  "Supervisor Mesa de Partes": "SUPERVISOR",
  "Encargado de Área": "AREA_ENCARGADA",
  "Creador de Flujos": "CREADOR_DE_FLUJOS",
};

/**
 * @description Obtiene la lista de estados en los que el rol especificado tiene permiso para editar.
 */
export function getEstadosEditablesPorRol(rolCookie: string): string[] {
  const rolInterno = ROL_MAPPING[rolCookie];

  if (!rolInterno) {
    console.error(`Rol de cookie no reconocido: ${rolCookie}`);
    return [];
  }

  return Object.entries(ESTADOS_BASE)
    .filter(([_, config]) =>
      config.editable_by.includes(rolInterno as RolInterno),
    )
    .map(([key, _]) => key);
}

/**
 * @description Obtiene la lista de estados visibles para un rol específico.
 */
export function getEstadosVisiblesPorRol(rolCookie: string): string[] {
  const rolInterno = ROL_MAPPING[rolCookie];

  if (!rolInterno) {
    console.error(`Rol de cookie no reconocido: ${rolCookie}`);
    return [];
  }

  return Object.entries(ESTADOS_BASE)
    .filter(([_, config]) => config.view_by.includes(rolInterno as RolInterno))
    .map(([key]) => key);
}

// Función para obtener estados visibles para dropdowns/selects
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
