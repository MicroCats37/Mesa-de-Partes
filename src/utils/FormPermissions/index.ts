// /lib/data/globalFormPermissions.ts (o al inicio de tu ModalActualizarSolicitud.tsx si prefieres)

// --- TIPOS DE PERMISOS PARA UN FORMULARIO ESPECÍFICO ---
// Definimos los permisos que esperamos para el formulario 'SolicitudActualizar'
type SolicitudPermissions = {
  canEditEstado: boolean;
  canEditFinalizado: boolean;
  canEditUsuarioAsignado: boolean;
  canEditUsuariosAdjuntados: boolean;
  canEditEvidencia: boolean;
};

// --- ESTRUCTURA GLOBAL DE PERMISOS ---
export const GLOBAL_PERMISSIONS = {
  // CLAVE 1: EL ROL DEL USUARIO (user.role)
  "Recepcion Mesa de Partes": {
    // CLAVE 2: EL NOMBRE DEL FORMULARIO
    SolicitudActualizar: {
      canEditEstado: true,
      canEditFinalizado: true,
      canEditUsuarioAsignado: true,
      canEditUsuariosAdjuntados: true,
      canEditEvidencia: true,
    } as SolicitudPermissions,

    ExpedienteCrear: {
      // ... campos específicos para el formulario 'Expediente'
      canCreateName: true,
      canEditFecha: true,
    },
  },

  // CLAVE 1: ROL de Recepción
  RECEPCION_MESA_DE_PARTES: {
    SolicitudActualizar: {
      // Recepción solo puede modificar el estado inicial y añadir/ver evidencias
      canEditEstado: true,
      canEditFinalizado: false,
      canEditUsuarioAsignado: false,
      canEditUsuariosAdjuntados: false,
      canEditEvidencia: true,
    } as SolicitudPermissions,

    // Si no tiene permisos en otros formularios, simplemente no se define aquí
  },

  // CLAVE 1: ROL por defecto (seguridad)
  DEFAULT: {
    SolicitudActualizar: {
      // Permisos mínimos por defecto
      canEditEstado: false,
      canEditFinalizado: false,
      canEditUsuarioAsignado: false,
      canEditUsuariosAdjuntados: false,
      canEditEvidencia: false, // Por seguridad, incluso evidencia puede ser false por defecto
    } as SolicitudPermissions,
  },
};

// --- FUNCIÓN UTILITARIA PARA ACCEDER A LOS PERMISOS ---

type RoleKey = keyof typeof GLOBAL_PERMISSIONS;
type FormKey = keyof (typeof GLOBAL_PERMISSIONS)[RoleKey];

/**
 * Obtiene los permisos específicos para un formulario y rol dados.
 * @param userRole El rol del usuario logueado (ej: 'SUPERVISOR').
 * @param formName El identificador del formulario (ej: 'SolicitudActualizar').
 * @returns Un objeto con las banderas de permiso para ese formulario.
 */
export const getFormPermissions = (
  userRole: string,
  formName: FormKey,
): SolicitudPermissions => {
  // Normalizamos el rol a mayúsculas para que coincida con las claves del mapa
  const role = userRole.toUpperCase() as RoleKey;

  // 1. Intentar encontrar los permisos del rol específico
  const rolePermissions = GLOBAL_PERMISSIONS[role];

  // 2. Si no se encuentra el rol, usar 'DEFAULT'
  const finalPermissions = rolePermissions || GLOBAL_PERMISSIONS["DEFAULT"];

  // 3. Devolver los permisos del formulario específico (o un objeto vacío si no existe el formulario)
  return (finalPermissions?.[formName] ||
    GLOBAL_PERMISSIONS["DEFAULT"]?.["SolicitudActualizar"] ||
    {}) as SolicitudPermissions;
};
