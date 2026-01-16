// src/app/dashboard/solicitudes/utils/useSolicitudUI.tsx
import { useMemo } from "react";
import { Briefcase, User, FileText, CheckCircle } from "lucide-react";
import { FormSection } from "@/components/general/genericForm/GenericInput";
import { ESTADOSFLAT, getEstadoLabel, getEstadosVisiblesPorRol } from "@/lib/data/solicitud/estados";
import { SolicitudPermissions } from "@/lib/FormsPermissions";
import { LoginUserData } from "@/schemas/auth";

// Importamos el tipo desde tu archivo de permisos
 // Ajusta la ruta a tu index.ts

export const useSolicitudUI = (permissions: SolicitudPermissions,rol: LoginUserData["rol"]): FormSection[] => {
  return useMemo(() => [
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
          type: "select",
          options: getEstadosVisiblesPorRol(rol).map(e => ({ label: getEstadoLabel(e), value: e })),
          disabled: !permissions.canEditEstado, // <--- Bloqueo Dinámico
          containerClassName: "col-span-12 md:col-span-6",
        },
        {
          name: "finalizado",
          label: "Finalizar Solicitud",
          type: "checkbox",
          description: "Marcar para cerrar el flujo de atención.",
          disabled: !permissions.canEditFinalizado, // <--- Bloqueo Dinámico
          containerClassName: "col-span-12 md:col-span-6 flex items-end pb-2",
        }
      ]
    },
    {
      title: "Asignación de Personal",
      icon: User,
      fields: [
        {
          name: "usuario_asignado",
          label: "Usuario Responsable",
          type: "custom",
          disabled: !permissions.canEditUsuarioAsignado, // <--- Bloqueo Dinámico
          containerClassName: "col-span-12 md:col-span-6",
        },
        {
          name: "usuarios_adjuntados",
          label: "Colaboradores",
          type: "custom",
          disabled: !permissions.canEditUsuariosAdjuntados, // <--- Bloqueo Dinámico
          containerClassName: "col-span-12 md:col-span-6",
        },
      ]
    },
    {
      title: "Evidencia y Archivos",
      icon: FileText,
      fields: [
        { 
          // IMPORTANTE: Este 'name' debe coincidir con customFields.anexos
          name: "anexos", 
          label: "Documentos Adjuntos", 
          type: "custom", 
          disabled: !permissions.canEditEvidencia, // <--- Bloqueo Dinámico
          containerClassName: "col-span-12"
        },
      ]
    }
  ], [permissions]);
};