"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { SubmitHandler } from "react-hook-form";
import { Reply } from "lucide-react";

// --- UI COMPONENTS ---
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// --- GENERIC COMPONENTS ---
import { GenericForm } from "@/components/general/genericForm/GenericForm";
import { AnexosManager } from "@/app/dashboard/solicitudes/_components/forms/AnexosManager"; // Ajusta esta ruta si es necesario

// --- SCHEMAS, HOOKS Y UTILS ---
import {
  ComentarioFormCreateSchema,
  type ComentarioCreate,
  type Comentario,
} from "@/validations/solicitudes";
import { usePostComentario } from "@/app/dashboard/solicitudes/_hooks/useComentariosSolicitud";

import { buildAnexosFormData } from "@/utils/FormPermissions/FormAnexos/formDataBuilder"; // 👈 IMPORTANTE: Tu nueva utilidad
import { comentarioUI } from "@/app/dashboard/solicitudes/utils/comentarioUI"; // 👈 La UI que definimos en el Paso 2
import { getUserName } from "@/utils/functions/getUserName";

interface ReplyFormProps {
  parentComment: Comentario;
  solicitudId: string;
  isOpen: boolean;
  onClose: () => void;
}
// Helper para obtener el nombre completo o fallback al username


export function ReplyForm({
  parentComment,
  solicitudId,
  isOpen,
  onClose,
}: ReplyFormProps) {
  const postComentarioMutation = usePostComentario(solicitudId);
  const parentUserName = getUserName(parentComment.usuario);
  
  // 1. Datos Iniciales
  const initialData = useMemo(() => ({
    texto: "",
    anexos: [], // Array vacío para el AnexosManager
    parent: parentComment.id, // ID del padre
  }), [parentComment.id]);

  // 2. Submit Handler Simplificado
  const handleSubmit: SubmitHandler<ComentarioCreate> = async (values) => {
    const formData = new FormData();

    formData.append("solicitud", solicitudId);
    formData.append("texto", values.texto);
    
    // Aseguramos que se envíe el ID del padre
    if (values.parent) {
      formData.append("parent", String(values.parent));
    }

    // 💡 LÓGICA DE ANEXOS UNIFICADA
    // Usamos tu utilidad estándar para procesar los archivos del AnexosManager
    if (values.anexos && values.anexos.length > 0) {
      buildAnexosFormData(formData, values.anexos, "anexos");
    }

    postComentarioMutation.mutate(formData, {
      onSuccess: () => {
        toast.success("Respuesta publicada con éxito.");
        onClose();
      },
      onError: () => {
        toast.error("Error al publicar la respuesta.");
      },
    });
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

          <GenericForm<ComentarioCreate>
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