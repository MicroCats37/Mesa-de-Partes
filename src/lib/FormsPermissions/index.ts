// /lib/data/globalFormPermissions.ts (o al inicio de tu ModalActualizarSolicitud.tsx si prefieres)

// --- TIPOS DE PERMISOS PARA UN FORMULARIO ESPECÍFICO ---
// Definimos los permisos que esperamos para el formulario 'SolicitudActualizar'
export type SolicitudPermissions = {
  canEditEstado: boolean;
  canEditFinalizado: boolean;
  canEditUsuarioAsignado: boolean;
  canEditUsuariosAdjuntados: boolean;
  canEditEvidencia: boolean;
};

// --- ESTRUCTURA GLOBAL DE PERMISOS ---
export const GLOBAL_PERMISSIONS = {
  // ROL: Recepcion Mesa de Partes
  "Recepcion Mesa de Partes": {
    SolicitudActualizar: {
      canEditEstado: true,
      canEditFinalizado: false,
      canEditUsuarioAsignado: true,
      canEditUsuariosAdjuntados: true,
      canEditEvidencia: false,
    } as SolicitudPermissions,

    // --- AGREGAR ESTO PARA QUE PUEDAN CREAR ---
    SolicitudCrear: {
      canEditEstado: true,
      canEditFinalizado: false,
      canEditUsuarioAsignado: true,
      canEditUsuariosAdjuntados: false,
      canEditEvidencia: false,
    } as SolicitudPermissions,

    ExpedienteCrear: {
      canCreateName: true,
      canEditFecha: true,
    },
  },

  // ROL: Encargado de Área
  "Encargado de Área": {
    SolicitudActualizar: {
      canEditEstado: true,
      canEditFinalizado: true,
      canEditUsuarioAsignado: true,
      canEditUsuariosAdjuntados: true,
      canEditEvidencia: true,
    } as SolicitudPermissions,

    // --- AGREGAR ESTO TAMBIÉN AQUÍ ---
    SolicitudCrear: {
      canEditEstado: true,
      canEditFinalizado: false,
      canEditUsuarioAsignado: true,
      canEditUsuariosAdjuntados: true,
      canEditEvidencia: true,
    } as SolicitudPermissions,
  },

  "Creador de Flujos": {
    SolicitudActualizar: {
      canEditEstado: true,
      canEditFinalizado: true,
      canEditUsuarioAsignado: true,
      canEditUsuariosAdjuntados: true,
      canEditEvidencia: true,
    } as SolicitudPermissions,
    SolicitudCrear: {
      canEditEstado: true,
      canEditFinalizado: true,
      canEditUsuarioAsignado: true,
      canEditUsuariosAdjuntados: true,
      canEditEvidencia: true,
    } as SolicitudPermissions,
  },
  // DEFAULT (Se mantiene restrictivo por seguridad)
  DEFAULT: {
      SolicitudActualizar: {
        canEditEstado: false,
        canEditFinalizado: false,
        canEditUsuarioAsignado: false,
        canEditUsuariosAdjuntados: false,
        canEditEvidencia: false,
      } as SolicitudPermissions,
      // Puedes agregar un DEFAULT para crear si quieres que sea abierto por defecto, 
      // pero es mejor definirlo por rol como arriba.
    },
  };

  // --- FUNCIÓN UTILITARIA PARA ACCEDER A LOS PERMISOS ---

  type RoleKey = keyof typeof GLOBAL_PERMISSIONS;
  type FormKey = keyof(typeof GLOBAL_PERMISSIONS)[RoleKey];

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

    // 1. Intentar encontrar los permisos del rol específico
    const rolePermissions = GLOBAL_PERMISSIONS[userRole as RoleKey];

    // 2. Si no se encuentra el rol, usar 'DEFAULT'
    const finalPermissions = rolePermissions || GLOBAL_PERMISSIONS["DEFAULT"];

    // 3. Devolver los permisos del formulario específico (o un objeto vacío si no existe el formulario)
    return (finalPermissions?.[formName] ||
      GLOBAL_PERMISSIONS["DEFAULT"]?.["SolicitudActualizar"] ||
      {}) as SolicitudPermissions;
  };
