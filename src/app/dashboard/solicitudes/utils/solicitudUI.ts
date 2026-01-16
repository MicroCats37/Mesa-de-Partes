import { FormSection } from "@/components/general/genericForm/GenericInput";
import { FileText, User, Users, Briefcase } from "lucide-react";
import { ESTADOSFLAT } from "@/lib/data/solicitud/estados";

export const solicitudUI: FormSection[] = [
  {
    title: "Detalles de la Solicitud",
    icon: Briefcase,
    fields: [
      {
        name: "expediente",
        label: "Expediente Asociado",
        type: "custom", // Custom Select
        required: true,
        containerClassName: "col-span-12",
      },
      {
        name: "estado",
        label: "Estado Actual",
        type: "select",
        options: ESTADOSFLAT.map(e => ({ label: e, value: e })),
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "finalizado",
        label: "Marcar como Finalizado",
        type: "checkbox",
        description: "Al finalizar, se cerrará el flujo de atención.",
        containerClassName: "col-span-12 md:col-span-6",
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
        type: "custom", // Custom Select
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "usuarios_adjuntados",
        label: "Colaboradores Adjuntos",
        type: "custom", // MultiSelect
        containerClassName: "col-span-12 md:col-span-6",
      },
    ]
  },
  {
    title: "Evidencia y Archivos",
    icon: FileText,
    fields: [
      { 
        name: "evidencia_anexada", 
        label: "Documentos de Evidencia", 
        type: "custom" 
      },
    ]
  }
];