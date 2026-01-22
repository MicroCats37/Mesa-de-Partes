import {
  FileText,
  FolderOpen,
  Hash,
  Mail,
  MessageSquare,
  Phone,
  User,
} from "lucide-react"; // Agregué MessageSquare para el icono si gustas
import type { FormSection } from "@/components/general/genericForm/GenericInput";
import { TIPOS_DOCUMENTO, TIPOS_PERSONA } from "@/lib/data/documento";

export const expedienteUI: FormSection[] = [
  {
    title: "Información del Solicitante",
    icon: User,
    fields: [
      {
        name: "tipo_persona",
        label: "Tipo de Persona",
        type: "select",
        options: TIPOS_PERSONA,
        required: true,
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "dni",
        label: "DNI",
        type: "text",
        placeholder: "Ingrese 8 dígitos",
        icon: Hash,
        containerClassName: "col-span-12 md:col-span-6",
      },
      // Campos Custom
      { name: "ruc", label: "RUC", type: "custom" },
      { name: "razon_social", label: "Razón Social", type: "custom" },

      {
        name: "nombres",
        label: "Nombres",
        type: "text",
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "apellidos",
        label: "Apellidos",
        type: "text",
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "telefono",
        label: "Teléfono",
        type: "text",
        icon: Phone,
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "correo",
        label: "Correo Electrónico",
        type: "text",
        icon: Mail,
        required: true,
        containerClassName: "col-span-12 md:col-span-6",
      },
    ],
  },
  {
    title: "Detalles del Documento",
    icon: FileText,
    fields: [
      {
        name: "tipo_documento",
        label: "Tipo de Documento",
        type: "select",
        options: TIPOS_DOCUMENTO,
        required: true,
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "numero_documento",
        label: "N° Documento",
        type: "text",
        required: true,
        containerClassName: "col-span-12 md:col-span-6",
      },
      {
        name: "numero_folios",
        label: "N° Folios",
        type: "number",
        defaultValue: 1,
        required: true,
        containerClassName: "col-span-12 md:col-span-4",
      },
      {
        name: "asunto",
        label: "Asunto",
        type: "textarea",
        required: true,
        containerClassName: "col-span-12",
      },
      // --- CAMPO AGREGADO ---
      {
        name: "observaciones",
        label: "Observaciones",
        type: "textarea",
        placeholder: "Información adicional o notas relevantes...",
        required: false, // Opcional según tu schema
        containerClassName: "col-span-12",
      },
    ],
  },
  {
    title: "Archivos Adjuntos",
    icon: FolderOpen,
    fields: [
      { name: "archivo_principal", label: "Principal", type: "custom" },
      { name: "anexos", label: "Anexos", type: "custom" },
    ],
  },
];
