export type RolInterno = "MESA_DE_PARTES" | "SUPERVISOR" | "AREA_ENCARGADA";

export const ESTADOS_BASE: Record<
  string,
  {
    label: string;
    roles: RolInterno[];
  }
> = {
  PENDIENTE: {
    label: "Pendiente",
    roles: ["MESA_DE_PARTES"],
  },
  ENVIADO_SUPERVISOR: {
    label: "Enviado a Supervisor",
    roles: ["MESA_DE_PARTES", "SUPERVISOR"],
  },
  EN_REVISION: {
    label: "En Revisión",
    roles: ["SUPERVISOR"],
  },
  OBSERVADO: {
    label: "Observado",
    roles: ["SUPERVISOR"],
  },
  APROBADO: {
    label: "Enviada a Area Encargada",
    roles: ["SUPERVISOR", "AREA_ENCARGADA"],
  },
  RECHAZADO: {
    label: "Rechazado",
    roles: ["AREA_ENCARGADA"],
  },
  CERRADO: {
    label: "Cerrado",
    roles: ["AREA_ENCARGADA"],
  },
};

// Mapeo de roles de la cookie a roles internos
export const ROL_MAPPING: Record<string, string> = {
  "Recepcion Mesa de Partes": "MESA_DE_PARTES",
  "Supervisor Mesa de Partes": "SUPERVISOR",
  "Encargado de Área": "AREA_ENCARGADA",
};

// Función para obtener estados permitidos según el rol del usuario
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
