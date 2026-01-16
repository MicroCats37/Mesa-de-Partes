"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { SubmitHandler } from "react-hook-form";
import { Lock } from "lucide-react";
import { Label } from "@/components/ui/label";

// --- ZOD & TYPES ---
import { 
  SolicitudFormSchema, 
  SolicitudBaseSchema, 
  SolicitudFormData, 
  Solicitud 
} from "@/validations/solicitudes";

// --- AUTH & PERMISOS ---
import { LoginUserData } from "@/schemas/auth";
import { getFormPermissions } from "@/lib/FormsPermissions"; 

// --- UTILS ---
import { buildAnexosFormData } from "@/utils/FormPermissions/FormAnexos/formDataBuilder";
 

// --- COMPONENTS ---
import { GenericForm } from "@/components/general/genericForm/GenericForm";
import { FieldWrapperProps } from "@/components/general/genericForm/GenericInput";
import { useSolicitudUI } from "../../_hooks/useSolicitudUI";
import { AnexosManager } from "./AnexosManager";
import { SmartUserSelect } from "./SmartUserSelect";
import { SmartCollaboratorsSelect } from "./SmartCollaboratorsSelect";


// =====================================================================
// WRAPPER DE ESTILO (Local)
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
  solicitud?: Solicitud | null;
  expedienteBase?: { id: string; id_publico: string } | null;
  currentUser: LoginUserData; 
  onSave: (formData: SolicitudFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function SolicitudForm({
  solicitud,
  expedienteBase,
  currentUser,
  onSave,
  onCancel,
  isLoading
}: SolicitudFormProps) {

  // 1. DETECCIÓN DE MODO Y PERMISOS
  const { isEditing, permissions } = useMemo(() => {
    const editing = !!solicitud;
    const formAction = editing ? "SolicitudActualizar" : "SolicitudCrear";
    const perms = getFormPermissions(currentUser.rol, formAction as any);

    return { isEditing: editing, permissions: perms };
  }, [solicitud, currentUser.rol]);

  // 2. UI DINÁMICA
  const dynamicFormSections = useSolicitudUI(permissions,currentUser.rol);

  // 3. ADAPTADOR DE DATOS
  const initialData = useMemo(() => {
    const defaults = SolicitudBaseSchema.parse({});

    // MODO EDICIÓN
    if (isEditing && solicitud) {
      return {
        ...defaults,
        // Al editar, recuperamos el ID pero recuerda que NO se enviará
        expediente: String(expedienteBase?.id),
        
        usuario_asignado: solicitud.usuario_asignado?.id || null,
        usuarios_adjuntados: solicitud.usuarios_adjuntados?.map((u: any) => u.usuario?.id || u.id || u) || [],
        estado: solicitud.estado,
        finalizado: solicitud.finalizado,
        anexos: solicitud.anexos?.map((a: any) => ({ ...a, action: "update" })) || []
      };
    }

    // MODO CREACIÓN
    if (expedienteBase) {
      return { 
        ...defaults, 
        expediente: String(expedienteBase.id),
        estado: "EN_GESTION_MP" 
      };
    }
    return defaults;
  }, [isEditing, solicitud, expedienteBase]);

  // 4. SUBMIT HANDLER (LÓGICA CORREGIDA AQUÍ)
  const handleSubmit: SubmitHandler<SolicitudFormData> = async (values) => {
    try {
      const formData = new FormData();

      // REGLA 1: Expediente
      // Solo se envía si estamos CREANDO (!isEditing).
      // Si estamos editando, NO se envía para evitar errores de validación o intentos de cambio de padre.
      if (!isEditing && values.expediente) {
        formData.append("expediente", String(values.expediente));
      }

      // REGLA 2: Filtrado por Permisos (El resto sigue igual)
      
      if (permissions.canEditUsuarioAsignado && values.usuario_asignado) {
        formData.append("usuario_asignado", String(values.usuario_asignado));
      }

      if (permissions.canEditEstado && values.estado) {
        formData.append("estado", values.estado);
      }

      if (permissions.canEditFinalizado && values.finalizado !== undefined) {
        formData.append("finalizado", String(values.finalizado));
      }

      if (permissions.canEditUsuariosAdjuntados && values.usuarios_adjuntados) {
        values.usuarios_adjuntados.forEach(id => formData.append("usuarios_adjuntados", String(id)));
      }

      if (permissions.canEditEvidencia && values.anexos && values.anexos.length > 0) {
        buildAnexosFormData(formData, values.anexos, "anexos");
      }

      await onSave(formData as unknown as SolicitudFormData);
    } catch (error) {
      console.error("Error submit solicitud:", error);
      toast.error("Error al procesar la solicitud.");
    }
  };

  return (
    <GenericForm<SolicitudFormData>
      schema={SolicitudFormSchema}
      initialData={initialData}
      formSections={dynamicFormSections}
      globalFieldWrapper={LocalMaterialFieldWrapper}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isLoading={isLoading}
      submitButtonText={isEditing ? "Guardar Cambios" : "Crear Solicitud"}

      customFields={{
        // 1. ANEXOS
        anexos: (methods) => {
          const currentAnexos = methods.watch("anexos") || [];
          return (
            <div className="col-span-12 mt-4">
              {permissions.canEditEvidencia ? (
                <AnexosManager control={methods.control} name="anexos" />
              ) : (
                <div className="p-4 border border-dashed rounded bg-muted/20 text-center text-muted-foreground text-sm">
                  {currentAnexos.length > 0
                    ? "Tiene archivos adjuntos pero no tiene permiso para editarlos."
                    : "No hay evidencias adjuntas y no tiene permiso para agregar."}
                </div>
              )}
            </div>
          );
        },

        // 2. EXPEDIENTE (Visualmente Bloqueado)
        expediente: (methods) => {
          const displayText =
            expedienteBase?.id_publico ||
            "Sin Vinculación";

          return (
            <LocalMaterialFieldWrapper
              field={{ name: "expediente", label: "Expediente Vinculado" } as any}
              labelId="expediente"
              error={methods.formState.errors.expediente}
            >
              <input type="hidden" {...methods.register("expediente")} />
              <div className="flex items-center h-10 w-full border-b border-slate-200 bg-slate-50/50 px-0 text-sm cursor-not-allowed">
                <div className="mr-2 text-muted-foreground">
                  <Lock className="h-3.5 w-3.5" />
                </div>
                <span className="font-semibold text-foreground tracking-wide">
                  {displayText}
                </span>
              </div>
            </LocalMaterialFieldWrapper>
          );
        },

        // 3. USUARIO ASIGNADO
        usuario_asignado: () => (
          <div className="col-span-12 md:col-span-6">
            <SmartUserSelect
              name="usuario_asignado"
              label="Usuario Principal"
              disabled={!permissions.canEditUsuarioAsignado}
            />
          </div>
        ),

        // 4. COLABORADORES
        usuarios_adjuntados: () => (
          <div className="col-span-12 md:col-span-6">
            <SmartCollaboratorsSelect
              name="usuarios_adjuntados"
              label="Colaboradores"
              disabled={!permissions.canEditUsuariosAdjuntados}
            />
          </div>
        )
      }}
    />
  );
}