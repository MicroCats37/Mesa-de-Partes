"use client";

import { useMemo } from "react";
import { Aperture, MessageSquare, Reply } from "lucide-react";
import type { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";

// Hooks
import { usePostComentario } from "@/app/dashboard/solicitudes/_hooks/useComentariosSolicitud";
import { comentarioUI } from "@/app/dashboard/solicitudes/utils/comentarioUI";
import { getUserName } from "@/utils/functions/getUserName";

// Components
import { AnexosManager } from "@/components/general/anexos/AnexosManager";
import { GenericForm } from "@/components/general/genericForm/GenericForm";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

// Schemas & Utils
import {
    type ComentarioType,
    type ComentarioCreateForm,
    ComentarioFormCreateSchema,
} from "@/validations/solicitudes";
import { buildApiPayload } from "@/utils/root";
import { prepareAnexosPayload } from "@/utils/FormPermissions/FormAnexos/formDataBuilderRoot";

interface CommentDialogProps {
    isOpen: boolean;
    onClose: () => void;
    solicitudId: string;
    expedienteId?: string;
    parentComment?: ComentarioType;
}

/**
 * Modal para crear un nuevo comentario o responder a uno existente.
 */
export function CommentDialog({
    isOpen,
    onClose,
    solicitudId,
    expedienteId,
    parentComment,
}: CommentDialogProps) {
    // Hook con ambos IDs para sincronización correcta
    const postComentarioMutation = usePostComentario({
        solicitudId,
        expedienteId
    });

    const isReply = !!parentComment;

    // Configuración dinámica según si es respuesta o nuevo
    const title = isReply
        ? `Responder a ${getUserName(parentComment?.usuario)}`
        : "Nuevo Comentario";

    const Icon = isReply ? Reply : MessageSquare;
    const submitText = isReply ? "Enviar Respuesta" : "Publicar Comentario";

    // Datos iniciales
    const initialData = useMemo(
        () => ({
            texto: "",
            anexos: [],
            parent: parentComment?.id || undefined,
        }),
        [parentComment]
    );

    // Submit Handler
    const handleSubmit: SubmitHandler<ComentarioCreateForm> = async (values) => {
        try {
            const payloadData: Record<string, unknown> = {
                ...values,
                solicitud: solicitudId,
            };

            // Procesar anexos
            if (values.anexos && values.anexos.length > 0) {
                payloadData.anexos = prepareAnexosPayload(values.anexos);
            } else {
                payloadData.anexos = [];
            }

            // Construir FormData o JSON según contenido
            const finalPayload = buildApiPayload(payloadData);

            await postComentarioMutation.mutateAsync(finalPayload as FormData);
            onClose();
        } catch (error) {
            console.error("Error submit comentario:", error);
            toast.error("Error al procesar el comentario.");
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
                <DialogHeader className="px-4 py-3 bg-muted/30 border-b">
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <Icon className="h-4 w-4 text-primary" />
                        {title}
                    </DialogTitle>
                </DialogHeader>

                <div className="p-4">
                    {/* Cita del comentario padre (si es respuesta) */}
                    {isReply && parentComment && (
                        <div className="mb-4 pl-3 border-l-2 border-primary/30 text-xs text-muted-foreground italic line-clamp-2 bg-muted/10 py-2 rounded-r">
                            &quot;{parentComment.texto}&quot;
                        </div>
                    )}

                    <GenericForm<ComentarioCreateForm>
                        schema={ComentarioFormCreateSchema}
                        initialData={initialData}
                        formSections={comentarioUI}
                        onSubmit={handleSubmit}
                        onCancel={onClose}
                        isLoading={postComentarioMutation.isPending}
                        submitButtonText={submitText}
                        customFields={{
                            anexos: (methods) => (
                                <div className="mt-2">
                                    <AnexosManager
                                        control={methods.control}
                                        name="anexos"
                                        label="Adjuntar archivos"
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
