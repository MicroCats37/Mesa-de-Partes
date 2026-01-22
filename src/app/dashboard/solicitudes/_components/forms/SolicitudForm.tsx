"use client";

import { Lock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";

// --- COMPONENTS ---
import { GenericForm } from "@/components/general/genericForm/GenericForm";
import type { FieldWrapperProps } from "@/components/general/genericForm/GenericInput";
import { Label } from "@/components/ui/label";
import { SmartUserSelect } from "./SmartUserSelect";
import { AnexosManager } from "@/components/general/anexos/AnexosManager";
import { SmartEstadoSelect } from "./SmartEstadoSelect";
import { SmartCollaboratorsSelect } from "./SmartCollaboratorsSelect";

// --- AUTH & PERMISOS ---
import { getFormPermissions } from "@/lib/FormsPermissions";
import type { LoginUserData } from "@/schemas/auth";

// --- UTILS (NUEVO SISTEMA) ---
 // Tu limpiador lógico
import { useSolicitudUI } from "../../_hooks/useSolicitudUI";

// --- ZOD & TYPES ---
import {
  SolicitudCreateSchema,
  SolicitudUpdateSchema,
  type SolicitudCreateFormData,
  type SolicitudUpdateFormData
} from "@/validations/solicitudes";
import { prepareAnexosPayload } from "@/utils/FormPermissions/FormAnexos/formDataBuilderRoot";
import { buildApiPayload } from "@/utils/root";

// Unión de tipos del Formulario (UI)
type SolicitudFormValues = SolicitudCreateFormData | SolicitudUpdateFormData;

// =====================================================================
// WRAPPER DE ESTILO LOCAL
// =====================================================================
const LocalMaterialFieldWrapper = ({ children, field, error, labelId }: FieldWrapperProps) => (
  <div className={`relative pt-5 ${field.containerClassName || "col-span-12"}`}>
    <div className="relative group">
      <div className="[&_input]:border-0 [&_input]:border-b-2 [&_input]:rounded-none [&_input]:px-0 [&_input]:shadow-none [&_input]:border-slate-200 focus-within:[&_input]:border-primary [&_input]:bg-transparent transition-colors">
        {children}
      </div>
      {!field.hidden && (
        <Label
          htmlFor={labelId}
          className={`absolute left-0 -top-3 text-xs font-bold uppercase tracking-wider transition-all 
            ${error ? "text-destructive" : "text-muted-foreground group-focus-within:text-primary"}`}
        >
          {field.label} {field.required && <span className="text-destructive">*</span>}
        </Label>
      )}
    </div>
    <div className="h-4 mt-1">
      {error && (
        <p className="text-[10px] text-destructive font-medium animate-in slide-in-from-left-1">
          {error.message}
        </p>
      )}
    </div>
  </div>
);

interface SolicitudFormProps {
  solicitud?: any; 
  expedienteBase?: { id: string; id_publico: string } | null;
  currentUser: LoginUserData;
  // Aceptamos FormData o el Objeto original según lo que retorne el builder
  onSave: (payload: FormData ) => Promise<void>; 
  onCancel: () => void;
  isLoading?: boolean;
}

export default function SolicitudForm({
  solicitud,
  expedienteBase,
  currentUser,
  onSave,
  onCancel,
  isLoading,
}: SolicitudFormProps) {
  
  // 1. ESTADO "EN VIVO"
  const [liveUser, setLiveUser] = useState<any>(null);

  // 2. Detectar Modo
  const { isEditing, permissions } = useMemo(() => {
    const editing = !!solicitud;
    const formAction = editing ? "SolicitudActualizar" : "SolicitudCrear";
    const perms = getFormPermissions(currentUser.rol, formAction as any);
    return { isEditing: editing, permissions: perms };
  }, [solicitud, currentUser.rol]);

  // 3. Selección del Schema
  const currentSchema = isEditing ? SolicitudUpdateSchema : SolicitudCreateSchema;
  
  // 4. UI Section
  const dynamicFormSections = useSolicitudUI(permissions, currentUser.rol);

  // 5. Datos Iniciales
  const initialData = useMemo(() => {
    const defaults = {
      usuario_asignado: null,
      usuarios_adjuntados: [],
      anexos: [],
      finalizado: false,
      estado: "EN_GESTION_MP",
      expediente: "", 
    };

    if (isEditing && solicitud) {
      return {
        ...defaults,
        expediente: String(expedienteBase!.id),
        usuario_asignado: solicitud.usuario_asignado?.id || null,
        // Mapeo seguro de IDs
        usuarios_adjuntados: solicitud.usuarios_adjuntados?.map((u: any) => u.usuario?.id || u.id || u) || [],
        estado: solicitud.estado,
        finalizado: solicitud.finalizado,
        // Transformar anexos del backend a formato UI (action: none)
        anexos: solicitud.anexos?.map((a: any) => ({ 
            id: a.id,
            descripcion: a.descripcion,
            file: a.archivo_anexo, // URL string
            action: "none"
        })) || [],
      };
    }

    if (expedienteBase) {
      return {
        ...defaults,
        expediente: String(expedienteBase.id), 
        estado: "EN_GESTION_MP",
      };
    }
   
    return defaults;
  }, [isEditing, solicitud, expedienteBase]);

  // ===========================================================================
  // 6. EL NUEVO SUBMIT REFACTORIZADO (Limpio y Robusto)
  // ===========================================================================
  const handleSubmit: SubmitHandler<SolicitudFormValues> = async (values) => {
    try {
      // A. Partimos de los valores del formulario
      const payloadData: any = { ...values };

      // B. LIMPIEZA POR PERMISOS 
      // Si el permiso es falso, quitamos la clave del objeto para no enviarla.

      // 1. Estado y Finalización
      if (!permissions.canEditEstado) {
        delete payloadData.estado;
      }

      if (!permissions.canEditFinalizado) {
        delete payloadData.finalizado;
      }

      // 2. Usuario Principal
      if (!permissions.canEditUsuarioAsignado) {
        delete payloadData.usuario_asignado;
      }

      // 3. Colaboradores (Usuarios Adjuntados)
      if (!permissions.canEditUsuariosAdjuntados) {
        delete payloadData.usuarios_adjuntados;
      } else {
        // Si tiene permiso pero está vacío, aseguramos el array para el backend
        if (values.usuarios_adjuntados?.length === 0) {
          payloadData.usuarios_adjuntados = [];
        }
      }

      // 4. Procesar Anexos (Solo si tiene permiso)
      if (permissions.canEditEvidencia) {
        // Transformamos la lista UI a la lista limpia [{action, file, descripcion}]
        payloadData.anexos = prepareAnexosPayload(values.anexos || []);
      } else {
        // Si no tiene permiso, quitamos el campo totalmente
        delete payloadData.anexos;
      }

      // C. El Expediente es de solo lectura, pero suele ser necesario enviarlo 
      // en la creación. En actualización podrías borrarlo si el backend no lo permite cambiar.
      if (isEditing) {
        delete payloadData.expediente;
      }

      // D. Construcción Automática (FormData + JSON Tokenizado)
      const finalPayload = buildApiPayload(payloadData);
      
      await onSave(finalPayload as any);
      
    } catch (error) {
      console.error("Error crítico submit solicitud:", error);
      toast.error("Error al procesar la solicitud.");
    }
  };
  const expedienteDisplayText = 
    expedienteBase?.id_publico || 
    (solicitud?.expediente as any)?.id_publico || 
    "Sin Vinculación";

  return (
    <GenericForm<SolicitudFormValues>
      schema={currentSchema}
      initialData={initialData}
      formSections={dynamicFormSections}
      globalFieldWrapper={LocalMaterialFieldWrapper}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isLoading={isLoading}
      submitButtonText={isEditing ? "Guardar Cambios" : "Crear Solicitud"}
      
      customFields={{
        // A. ESTADO
        estado: (methods) => (
          <div className="col-span-12 md:col-span-6">
            <SmartEstadoSelect
              control={methods.control}
              name="estado"
              label="Estado Actual"
              rol={currentUser.rol}
              disabled={!permissions.canEditEstado}
              usuarioAsignado={liveUser || solicitud?.usuario_asignado} 
            />
          </div>
        ),

        // B. USUARIO ASIGNADO
        usuario_asignado: (methods) => (
          <div className="col-span-12 md:col-span-6">
            <SmartUserSelect
              control={methods.control}
              name="usuario_asignado"
              label="Usuario Principal"
              disabled={!permissions.canEditUsuarioAsignado}
              onUserSelect={(user) => setLiveUser(user)} 
            />
          </div>
        ),

        // C. EXPEDIENTE
        expediente: (methods) => (
          <LocalMaterialFieldWrapper
            field={{ name: "expediente", label: "Expediente Vinculado" } as any}
            labelId="expediente"
            error={!isEditing ? (methods.formState.errors as any).expediente : undefined}
          >
            <input type="hidden" {...methods.register("expediente")} />
            <div className="flex items-center h-10 w-full border-b border-slate-200 bg-slate-50/50 px-0 text-sm cursor-not-allowed">
              <div className="mr-2 text-muted-foreground">
                <Lock className="h-3.5 w-3.5" />
              </div>
              <span className="font-semibold text-foreground tracking-wide">
                {expedienteDisplayText}
              </span>
            </div>
          </LocalMaterialFieldWrapper>
        ),

        // D. ANEXOS (Gestor Visual)
        anexos: (methods) => {
          const currentAnexos = methods.watch("anexos") || [];
          return (
            <div className="col-span-12 mt-4">
              {permissions.canEditEvidencia ? (
                <AnexosManager control={methods.control} name="anexos" />
              ) : (
                <div className="p-4 border border-dashed rounded bg-muted/20 text-center text-muted-foreground text-sm">
                  {currentAnexos.length > 0
                    ? `Hay ${currentAnexos.length} archivos adjuntos.`
                    : "Sin evidencias y sin permiso para editar."}
                </div>
              )}
            </div>
          );
        },

        // E. COLABORADORES
        usuarios_adjuntados: () => (
          <div className="col-span-12 md:col-span-6">
            <SmartCollaboratorsSelect
              name="usuarios_adjuntados"
              label="Usuarios Adjuntados"
              disabled={!permissions.canEditUsuariosAdjuntados}
            />
          </div>
        ),
      }}
    />
  );
}