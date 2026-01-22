"use client";

import { Reply } from "lucide-react";
import { useMemo } from "react";
import type { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { usePostComentario } from "@/app/dashboard/solicitudes/_hooks/useComentariosSolicitud";
import { comentarioUI } from "@/app/dashboard/solicitudes/utils/comentarioUI";

// --- NUEVO SISTEMA DE PAYLOAD ---
 // Limpiador lógico

// --- GENERIC COMPONENTS ---
import { GenericForm } from "@/components/general/genericForm/GenericForm";
// --- UI COMPONENTS ---
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { getUserName } from "@/utils/functions/getUserName";
// --- SCHEMAS, HOOKS Y UTILS ---
import {
  type ComentarioType,
  type ComentarioCreateForm,
  ComentarioFormCreateSchema,
} from "@/validations/solicitudes";
import { AnexosManager } from "@/components/general/anexos/AnexosManager";
import { prepareAnexosPayload } from "@/utils/FormPermissions/FormAnexos/formDataBuilderRoot";
import { buildApiPayload } from "@/utils/root";

interface ReplyFormProps {
  parentComment: ComentarioType;
  solicitudId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ReplyForm({
  parentComment,
  solicitudId,
  isOpen,
  onClose,
}: ReplyFormProps) {
  const postComentarioMutation = usePostComentario(solicitudId);
  const parentUserName = getUserName(parentComment.usuario);

  // 1. Datos Iniciales
  const initialData = useMemo(
    () => ({
      texto: "",
      anexos: [], 
      parent: parentComment.id, // ID del padre pre-cargado
    }),
    [parentComment.id],
  );

  // 2. Submit Handler Refactorizado (Estandarizado)
  const handleSubmit: SubmitHandler<ComentarioCreateForm> = async (values) => {
    try {
      // A. Preparamos el objeto lógico
      const payloadData: any = {
        ...values,
        solicitud: solicitudId, // Aseguramos que el ID de la solicitud viaje
        // 'parent' ya viene en values gracias a initialData, pero lo aseguramos:
        parent: values.parent || parentComment.id, 
      };

      // B. Procesamos Anexos (Limpieza lógica)
      if (values.anexos && values.anexos.length > 0) {
        payloadData.anexos = prepareAnexosPayload(values.anexos);
      } else {
        payloadData.anexos = [];
      }

      // C. Construcción Automática (JSON o FormData blindado)
      const finalPayload = buildApiPayload(payloadData);

      // D. Enviar
      postComentarioMutation.mutate(finalPayload as any, {
        onSuccess: () => {
          toast.success("Respuesta publicada con éxito.");
          onClose();
        },
        onError: () => {
          toast.error("Error al publicar la respuesta.");
        },
      });
      
    } catch (error) {
      console.error("Error submit reply:", error);
      toast.error("Error inesperado al responder.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden gap-0">
        {/* Header */}
        <DialogHeader className="px-4 py-3 bg-muted/20 border-b">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Reply className="h-4 w-4 text-primary" />
            Responder a {parentUserName}
          </DialogTitle>
        </DialogHeader>

        {/* Cuerpo con GenericForm */}
        <div className="p-4">
          {/* Pequeña referencia visual al comentario original */}
          <div className="mb-4 pl-3 border-l-2 border-primary/30 text-xs text-muted-foreground italic line-clamp-2">
            &quot;{parentComment.texto}&quot;
          </div>

          <GenericForm<ComentarioCreateForm>
            schema={ComentarioFormCreateSchema}
            initialData={initialData}
            formSections={comentarioUI} // Usamos la configuración compartida
            onSubmit={handleSubmit}
            onCancel={onClose}
            isLoading={postComentarioMutation.isPending}
            submitButtonText="Responder"
            // Inyectamos el AnexosManager en el slot 'custom'
            customFields={{
              anexos: (methods) => (
                <div className="mt-2">
                  <AnexosManager
                    control={methods.control}
                    name="anexos"
                    label="Adjuntar evidencia (Opcional)"
                  />
                </div>
              ),
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}