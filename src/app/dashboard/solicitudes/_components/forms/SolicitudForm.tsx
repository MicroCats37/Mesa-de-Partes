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

// --- UTILS ---
import { useSolicitudUI } from "../../_hooks/useSolicitudUI";
import { prepareAnexosPayload } from "@/utils/FormPermissions/FormAnexos/formDataBuilderRoot";
import { buildApiPayload } from "@/utils/root";

// --- ZOD & TYPES ---
import {
  SolicitudCreateSchema,
  SolicitudUpdateSchema,
  type SolicitudCreateFormData,
  type SolicitudUpdateFormData
} from "@/validations/solicitudes";
import { Solicitud, SolicitudCard } from "@/validations/expedientes";
import { AnexoItem } from "@/validations/anexos";

// Unión de tipos para el formulario genérico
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
  solicitud?: Solicitud | SolicitudCard; 
  expedienteBase?: { id: string; id_publico: string } | null;
  currentUser: LoginUserData;
  // Aceptamos cualquier payload válido para la API (FormData o JSON plano)
  onSave: (payload: any) => Promise<void>; 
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
  
  // 1. ESTADO "EN VIVO" (Para actualizar selectores dependientes)
  const [liveUser, setLiveUser] = useState<any>(null);

  // 2. DETECTAR MODO Y PERMISOS
  const { isEditing, permissions } = useMemo(() => {
    const editing = !!solicitud;
    // Si estamos editando, usamos la acción 'SolicitudActualizar', si no 'SolicitudCrear'
    const formAction = editing ? "SolicitudActualizar" : "SolicitudCrear";
    const perms = getFormPermissions(currentUser.rol, formAction as any);
    return { isEditing: editing, permissions: perms };
  }, [solicitud, currentUser.rol]);

  // 3. SELECCIÓN DE VALORES INICIALES (Tipado Estricto)
  const formDefaultValues = useMemo(() => {
    // CASO A: EDICIÓN (Schema: SolicitudUpdateSchema)
    if (isEditing && solicitud) {
      const updateData: SolicitudUpdateFormData = {
        usuario_asignado: solicitud.usuario_asignado?.id,
        // Mapeo defensivo para colaboradores
        usuarios_adjuntados: solicitud.usuarios_adjuntados?.map((u: any) => u.usuario?.id || u.id || u) || [],
        estado: solicitud.estado,
        finalizado: solicitud.finalizado ?? false,
        // Transformamos anexos del backend a formato UI (action: none para que no se re-suban)
        anexos: solicitud.anexos?.map((a) => ({ 
            id: a.id,
            descripcion: a.descripcion,
            file: a.archivo_anexo, // URL string
            action: "none"
        }) as AnexoItem) || [],
      };
      return updateData;
    }

    // CASO B: CREACIÓN (Schema: SolicitudCreateSchema)
    // Aquí el expediente es obligatorio
    const createData: SolicitudCreateFormData = {
      expediente: expedienteBase!.id, 
      usuario_asignado: null,
      usuarios_adjuntados: [],
      anexos: [],
      estado: "EN_GESTION_MP",
      finalizado: false,
    };
    return createData;

  }, [isEditing, solicitud, expedienteBase]);

  // 4. SELECCIÓN DEL SCHEMA CORRECTO
  const currentSchema = isEditing ? SolicitudUpdateSchema : SolicitudCreateSchema;
  
  // 5. DEFINICIÓN DE SECCIONES UI
  const dynamicFormSections = useSolicitudUI(permissions, currentUser.rol);

  // 6. MANEJO DEL ENVÍO (Limpio y Robusto)
  const handleSubmit: SubmitHandler<SolicitudFormValues> = async (values) => {
    try {
      // A. Clonamos los valores para no mutar el objeto original del form
      const payloadData: any = { ...values };

      // B. LIMPIEZA POR PERMISOS DE NEGOCIO
      
      // 1. Estado y Finalización
      if (!permissions.canEditEstado) delete payloadData.estado;
      if (!permissions.canEditFinalizado) delete payloadData.finalizado;

      // 2. Usuario Principal
      if (!permissions.canEditUsuarioAsignado) delete payloadData.usuario_asignado;

      // 3. Colaboradores
      if (!permissions.canEditUsuariosAdjuntados) {
        delete payloadData.usuarios_adjuntados;
      } else {
        // Aseguramos array vacío si es null/undefined para limpiar la relación
        if (!payloadData.usuarios_adjuntados) payloadData.usuarios_adjuntados = [];
      }

      // 4. Anexos / Evidencias
      if (permissions.canEditEvidencia) {
        // prepareAnexosPayload filtra los 'none' y prepara los 'create'/'delete'
        payloadData.anexos = prepareAnexosPayload(values.anexos || []);
      } else {
        delete payloadData.anexos;
      }

      // C. LIMPIEZA ESTRUCTURAL (Expediente)
      // En modo edición, el expediente no debe viajar nunca.
      if (isEditing) {
        delete payloadData.expediente;
      }

      // D. CONSTRUCCIÓN DEL PAYLOAD FINAL (FormData con JSON tokenizado)
      // Esta función se encarga de separar los Files reales del JSON data
      const finalPayload = buildApiPayload(payloadData);
      
      await onSave(finalPayload);
      
    } catch (error) {
      console.error("Error crítico submit solicitud:", error);
      toast.error("Error al procesar la solicitud. Revise los datos.");
    }
  };

  // Helper para mostrar texto del expediente
  const expedienteDisplayText = 
    expedienteBase?.id_publico || 
    (solicitud)?.id_publico || 
    "Sin Vinculación";

  return (
    <GenericForm<SolicitudFormValues>
      schema={currentSchema}
      initialData={formDefaultValues}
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

        // C. EXPEDIENTE (Solo Lectura Visual)
        expediente: (methods) => (
          <LocalMaterialFieldWrapper
            field={{ name: "expediente", label: "Expediente Vinculado" } as any}
            labelId="expediente"
            // Solo mostramos error si estamos creando, ya que en update no existe el campo
            error={!isEditing ? (methods.formState.errors as any).expediente : undefined}
          >
            {/* Solo registramos el input oculto si estamos creando. 
                En Update el campo no existe en el esquema, así que no lo registramos. */}
            {!isEditing && (
              <input type="hidden" {...methods.register("expediente")} />
            )}
            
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