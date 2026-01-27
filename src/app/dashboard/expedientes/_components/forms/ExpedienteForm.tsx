"use client";

import { useMemo } from "react";
import type { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";

import { GenericForm } from "@/components/general/genericForm/GenericForm";
import { MaterialFieldWrapper } from "@/components/general/genericForm/ui/MaterialFieldWrapper";
import { DatosSolicitanteSection } from "./DatosSolicitanteSection";
import { SmartFileField } from "./SmartFileField";
import { AnexosManager } from "@/components/general/anexos/AnexosManager";

// --- UTILS ---
import { buildApiPayload } from "@/utils/root";
import { prepareAnexosPayload } from "@/utils/FormPermissions/FormAnexos/formDataBuilderRoot";
import { expedienteUI } from "../../utils/expedienteUI";

// --- ZOD & TYPES ---
import {
  ExpedienteCreateSchema,
  ExpedienteUpdateSchema,
  type ExpedienteCreateFormData,
  type ExpedienteUpdateFormData,
  type Expediente // Tipo del backend
} from "@/validations/expedientes";

import { AnexoItem } from "@/validations/anexos";

// Unión de tipos para el formulario
type ExpedienteFormValues = ExpedienteCreateFormData | ExpedienteUpdateFormData;

interface ExpedienteFormProps {
  expediente?: Expediente | null;
  // Aceptamos FormData o el objeto limpio según lo procese buildApiPayload
  onSave: (payload: ExpedienteCreateFormData | ExpedienteUpdateFormData) => Promise<void>; 
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ExpedienteForm({
  expediente,
  onSave,
  onCancel,
  isLoading,
}: ExpedienteFormProps) {
  
  // 1. DETECTAR MODO
  const isEditing = !!expediente;

  // 2. SELECCIÓN DE VALORES INICIALES (Tipado Estricto)
  const formDefaultValues = useMemo(() => {
    
    // CASO A: EDICIÓN (Mapeo desde Backend -> Frontend)
    if (isEditing && expediente) {
      const updateData: ExpedienteUpdateFormData = {
        tipo_persona: expediente.tipo_persona || "NATURAL",
        dni: expediente.dni || "",
        ruc: expediente.ruc || "",
        razon_social: expediente.razon_social || "",
        nombres: expediente.nombres || "",
        apellidos: expediente.apellidos || "",
        cip: expediente.cip || "",
        telefono: (expediente as any).telefono || "", // Casting por si el backend devuelve null
        correo: (expediente as any).correo || "",
        tipo_documento: (expediente as any).tipo_documento || "SOLICITUD",
        numero_documento: (expediente as any).numero_documento || "",
        numero_folios: (expediente as any).numero_folios || 0,
        asunto: expediente.asunto || "",
        observaciones: (expediente as any).observaciones || "",
        
        // MAPEO DE ARCHIVO PRINCIPAL
        // Si viene del backend es un string (URL), lo asignamos a archivo_principal
        archivo_principal: expediente.archivo_principal || undefined,

        // MAPEO DE ANEXOS
        anexos: expediente.anexos?.map((a: any) => ({
          id: a.id,
          descripcion: a.descripcion,
          file: a.archivo_anexo, // URL
          action: "none"
        } as AnexoItem)) || []
      };
      return updateData;
    }

    // CASO B: CREACIÓN (Valores Limpios)
    const createData: ExpedienteCreateFormData = {
      tipo_persona: "NATURAL",
      dni: "",
      ruc: "",
      razon_social: "",
      nombres: "",
      apellidos: "",
      cip: "",
      telefono: "",
      correo: "",
      tipo_documento: "SOLICITUD",
      numero_documento: "",
      numero_folios: 0,
      asunto: "",
      observaciones: "",
      // En creación archivo_principal es undefined al inicio (Zod lo validará como requerido)
      archivo_principal: null, 
      anexos: []
    };
    return createData;

  }, [isEditing, expediente]);

  // 3. SELECCIÓN DEL SCHEMA
  const currentSchema = isEditing ? ExpedienteUpdateSchema : ExpedienteCreateSchema;

  // 4. SUBMIT REFACTORIZADO
  const handleSubmit: SubmitHandler<ExpedienteFormValues> = async (values) => {
    try {
      // A. Clonamos valores
      const payloadData: any = { ...values };

      // B. Procesamos Anexos (Galería)
      // prepareAnexosPayload maneja la lógica de 'create', 'delete', 'none'
      if (values.anexos) {
        payloadData.anexos = prepareAnexosPayload(values.anexos);
      }

      if (typeof payloadData.archivo_principal === 'string') {
        delete payloadData.archivo_principal;
      }
      const finalPayload = buildApiPayload(payloadData);
      await onSave(finalPayload);
    } catch (error) {
      console.error("Error crítico submit expediente:", error);
      toast.error("Error al procesar el expediente.");
    }
  };

  return (
    <GenericForm<ExpedienteFormValues>
      schema={currentSchema}
      initialData={formDefaultValues}
      formSections={expedienteUI}
      globalFieldWrapper={MaterialFieldWrapper}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isLoading={isLoading}
      submitButtonText={isEditing ? "Guardar Cambios" : "Registrar Expediente"}
      
      customFields={{
        // 1. SECCIÓN DE DATOS (Agrupa DNI, RUC, Nombres, etc.)
        tipo_persona: (methods) => (
          <div className="w-full flex">
            {/* Pasamos el form completo porque DatosSolicitante usa watch/setValue */}
            <DatosSolicitanteSection form={methods} />
          </div>
        ),

        // 2. SILENCIAR CAMPOS (Ya renderizados por DatosSolicitanteSection)
        // Deben existir en customFields para que GenericForm no los renderice automáticamente
        dni: () => null,
        ruc: () => null,
        razon_social: () => null,
        nombres: () => null,
        apellidos: () => null,
        telefono: () => null,
        correo: () => null,
        cip: () => null,

        // 3. ARCHIVO PRINCIPAL
        // Nota: Usamos "archivo_principal" para coincidir con el Schema y la utilidad Root
        archivo_principal: (methods) => (
          <div className="mb-4">
            <SmartFileField
              control={methods.control}
              name="archivo_principal" 
              label={isEditing ? "Reemplazar Archivo Principal" : "Archivo Principal del Expediente"}
              error={(methods.formState.errors as any).archivo_principal}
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