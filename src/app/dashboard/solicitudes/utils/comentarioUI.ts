import { MessageSquare, Paperclip } from "lucide-react";
import type { FormSection } from "@/components/general/genericForm/GenericInput";

export const comentarioUI: FormSection[] = [
  {
    title: "Contenido", // Opcional, GenericForm puede ocultar título si no se pasa icono
    fields: [
      {
        name: "texto",
        label: "Comentario",
        type: "textarea",
        placeholder: "Escriba su mensaje aquí...",
        required: true,
        containerClassName: "col-span-12",
      },
      {
        name: "anexos",
        label: "Archivos Adjuntos",
        type: "custom", // Delegamos al AnexosManager
        containerClassName: "col-span-12",
      },
    ],
  },
];
