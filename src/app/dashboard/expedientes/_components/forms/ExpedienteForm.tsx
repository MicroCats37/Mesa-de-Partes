"use client";

import { useMemo } from "react";
import type { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";

import { GenericForm } from "@/components/general/genericForm/GenericForm";
import { MaterialFieldWrapper } from "@/components/general/genericForm/ui/MaterialFieldWrapper";

// Limpiador lógico

// --- ZOD & TYPES ---
import {
  type Expediente,
  type ExpedienteFormData,
  ExpedienteFormDataSchema,
} from "@/validations/expedientes";
import { expedienteUI } from "../../utils/expedienteUI";
import { DatosSolicitanteSection } from "./DatosSolicitanteSection";
import { SmartFileField } from "./SmartFileField";
import { AnexosManager } from "@/components/general/anexos/AnexosManager";
import { buildApiPayload } from "@/utils/root";
import { prepareAnexosPayload } from "@/utils/FormPermissions/FormAnexos/formDataBuilderRoot";

interface ExpedienteFormProps {
  expediente?: Expediente | null;
  // Actualizamos la firma para aceptar FormData o el objeto original
  onSave: (formData: FormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ExpedienteForm({
  expediente,
  onSave,
  onCancel,
  isLoading,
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

  // B. SUBMIT REFACTORIZADO
  const handleSubmit: SubmitHandler<ExpedienteFormData> = async (values) => {
    try {
      // 1. Clonamos valores para no mutar el estado del form
      const payloadData: any = { ...values };

      // 2. Procesamos la lista de Anexos (Limpieza lógica)
      if (values.anexos && values.anexos.length > 0) {
        payloadData.anexos = prepareAnexosPayload(values.anexos);
      } else {
        payloadData.anexos = [];
      }
      if (values.archivo_principal instanceof File === false) {
        delete payloadData.archivo_principal;
      }
      // 4. Construcción Automática
      const finalPayload = buildApiPayload(payloadData);

      // 5. Enviar
      await onSave(finalPayload as any);

    } catch (error) {
      console.error("Error submit expediente:", error);
      toast.error("Error al procesar el expediente.");
    }
  };

  // C. RENDER
  return (
    <GenericForm<ExpedienteFormData>
      // Configuración Base
      schema={ExpedienteFormDataSchema}
      initialData={initialData}
      formSections={expedienteUI}
      // Estilos Globales
      globalFieldWrapper={MaterialFieldWrapper}
      // Acciones
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isLoading={isLoading}
      submitButtonText={expediente ? "Guardar Cambios" : "Registrar Expediente"}
      // Custom Fields
      customFields={{
        // 1. SECCIÓN DE DATOS
        tipo_persona: (methods) => (
          <div className="w-full flex">
            <DatosSolicitanteSection form={methods} />
          </div>
        ),

        // 2. SILENCIAR CAMPOS (Manejados por DatosSolicitanteSection)
        dni: () => null,
        ruc: () => null,
        razon_social: () => null,
        nombres: () => null,
        apellidos: () => null,
        telefono: () => null,
        correo: () => null,
        cip: () => null,

        // 3. ARCHIVO PRINCIPAL
        archivo_principal: (methods) => (
          <div className="mb-4">
            <SmartFileField
              control={methods.control}
              name="archivo_principal"
              error={methods.formState.errors.archivo_principal}
            />
          </div>
        ),

        // 4. ANEXOS ADICIONALES
        anexos: (methods) => (
          <div className="col-span-12 mt-2">
            <AnexosManager control={methods.control} name="anexos" />
          </div>
        ),
      }}
    />
  );
}