// src/app/dashboard/solicitudes/utils/useSolicitudUI.tsx

import { Briefcase, CheckCircle, FileText, User } from "lucide-react";
import { useMemo } from "react";
import type { FormSection } from "@/components/general/genericForm/GenericInput";
import {
  ESTADOSFLAT,
  getEstadoLabel,
  getEstadosVisiblesPorRol,
} from "@/lib/data/solicitud/estados";
import type { SolicitudPermissions } from "@/lib/FormsPermissions";
import type { LoginUserData } from "@/schemas/auth";

// Importamos el tipo desde tu archivo de permisos
// Ajusta la ruta a tu index.ts

export const useSolicitudUI = (
  permissions: SolicitudPermissions,
  rol: LoginUserData["rol"],
): FormSection[] => {
  return useMemo(
    () => [

      {
        title: "Derivación de Documento",
        icon: User,
        fields: [
          {
            name: "usuario_asignado",
            label: "Usuario Responsable",
            type: "custom",
            hidden: !permissions.canEditUsuarioAsignado, // <--- Ocultar si no hay permiso
            containerClassName: "col-span-12 md:col-span-6",
          },
          {
            name: "usuarios_adjuntados",
            label: "Usuarios Adjuntados",
            type: "custom",
            hidden: !permissions.canEditUsuariosAdjuntados, // <--- Ocultar si no hay permiso
            containerClassName: "col-span-12 md:col-span-6",
          },
        ],
      },
      {
        title: "Respuesta a la Solicitud",
        icon: FileText,
        fields: [
          {
            // IMPORTANTE: Este 'name' debe coincidir con customFields.anexos
            name: "anexos",
            label: "Documentos Adjuntos",
            type: "custom",
            hidden: !permissions.canEditEvidencia, // <--- Ocultar si no hay permiso
            containerClassName: "col-span-12",
          },
        ],
      },
      {
        title: "Detalles de la Solicitud",
        icon: Briefcase,
        fields: [
          {
            name: "expediente",
            label: "Expediente Vinculado",
            type: "custom",
            disabled: true, // Siempre bloqueado (ID visual)
            containerClassName: "col-span-12",
          },
          {
            name: "estado",
            label: "Estado Actual",
            type: "custom",
            hidden: !permissions.canEditEstado, // <--- Ocultar si no hay permiso
            containerClassName: "col-span-12 md:col-span-6",
          },
          {
            name: "finalizado",
            label: "Finalizar Solicitud",
            type: "checkbox",
            description: "Marcar para cerrar el flujo de atención.",
            hidden: !permissions.canEditFinalizado, // <--- Ocultar si no hay permiso
            containerClassName: "col-span-12 md:col-span-6 flex items-end pb-2",
          },
        ],
      },
    ],
    [permissions],
  );
};
