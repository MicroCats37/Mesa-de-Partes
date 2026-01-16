"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { SubmitHandler } from "react-hook-form";

// --- ZOD & TYPES ---
import { Expediente, ExpedienteFormData, ExpedienteFormDataSchema } from "@/validations/expedientes";

// --- UTILS & COMPONENTS ---
import { buildAnexosFormData } from "@/utils/FormPermissions/FormAnexos/formDataBuilder";
import { GenericForm } from "@/components/general/genericForm/GenericForm";
import { expedienteUI } from "../../utils/expedienteUI";
import { SmartFileField } from "./SmartFileField";
import { AnexosManager } from "@/app/dashboard/solicitudes/_components/forms/AnexosManager";
import { MaterialFieldWrapper } from "@/components/general/genericForm/ui/MaterialFieldWrapper";
import { DatosSolicitanteSection } from "./DatosSolicitanteSection"; // Componente nuevo

interface ExpedienteFormProps {
  expediente?: Expediente | null;
  onSave: (formData: ExpedienteFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ExpedienteForm({
  expediente,
  onSave,
  onCancel,
  isLoading
}: ExpedienteFormProps) {

  // A. DATOS INICIALES
  const initialData = useMemo(() => {
    const defaults = ExpedienteFormDataSchema.parse({}); 
    if (expediente) {
      try {
        const result = ExpedienteFormDataSchema.safeParse(expediente);
        if (result.success) return result.data;
        return { ...defaults, ...expediente };
      } catch (e) {
        return defaults;
      }
    }
    return defaults;
  }, [expediente]);

  // B. SUBMIT
  const handleSubmit: SubmitHandler<ExpedienteFormData> = async (values) => {
    try {
      const formData = new FormData();
      const manualKeys = ["anexos", "archivo_principal"]; 

      Object.entries(values).forEach(([key, value]) => {
        if (!manualKeys.includes(key) && value !== null && value !== undefined) {
          formData.append(key, String(value));
        }
      });

      if (values.archivo_principal instanceof File) {
        formData.append("archivo_principal", values.archivo_principal);
      }

      if (values.anexos && values.anexos.length > 0) {
        buildAnexosFormData(formData, values.anexos, "anexos");
      }

      await onSave(formData as unknown as ExpedienteFormData);
    } catch (error) {
      console.error("Error submit:", error);
      toast.error("Error al procesar el formulario.");
    }
  };

  // C. RENDER
  return (
    <GenericForm<ExpedienteFormData>
      // Configuración Base
      schema={ExpedienteFormDataSchema}
      initialData={initialData}
      formSections={expedienteUI} 
      
      // Estilos Globales (Importante para que el resto del form se vea igual)
      globalFieldWrapper={MaterialFieldWrapper} 
      
      // Acciones
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isLoading={isLoading}
      submitButtonText={expediente ? "Guardar Cambios" : "Registrar Expediente"}

      // Custom Fields
      customFields={{
        
        // 1. SECCIÓN DE DATOS (Reemplaza 'tipo_persona' por el bloque completo)
        tipo_persona: (methods) => (
          <div className="w-full flex">
             <DatosSolicitanteSection form={methods} />
          </div>
        ),

        // 2. SILENCIAR (Para evitar duplicados visuales)
        dni: () => null,
        ruc: () => null,
        razon_social: () => null,
        nombres: () => null,
        apellidos: () => null,
        telefono: () => null,
        correo: () => null,
        cip: () => null,

        // 3. ARCHIVOS
        archivo_principal: (methods) => (
          <div className="mb-4">
             <SmartFileField
                control={methods.control}
                name="archivo_principal"
                error={methods.formState.errors.archivo_principal}
              />
          </div>
        ),

        anexos: (methods) => (
          <div className="col-span-12 mt-2">
            <AnexosManager control={methods.control} name="anexos" />
          </div>
        ),
      }}
    />
  );
}