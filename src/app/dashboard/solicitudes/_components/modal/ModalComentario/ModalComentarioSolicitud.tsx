"use client";

import { MessageSquare } from "lucide-react";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { SolicitudCard } from "@/validations/solicitudes";
import { CommentSection } from "../../comentarios";

interface ModalComentariosSolicitudProps {
  solicitudActual: SolicitudCard;
}

/**
 * Modal simplificado para comentarios de solicitud.
 * Usa CommentSection como contenido principal.
 */
export default function ModalComentariosSolicitud({
  solicitudActual,
}: ModalComentariosSolicitudProps) {
  return (
    <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
      <DialogHeader className="p-6 border-b bg-background z-10 shrink-0">
        <DialogTitle className="flex items-center gap-2 text-xl">
          <MessageSquare className="h-5 w-5 text-primary" />
          Solicitud N° {solicitudActual.id_publico || solicitudActual.id}
        </DialogTitle>
        <DialogDescription>
          Hilo de conversación y seguimiento.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 overflow-hidden p-6 bg-muted/10">
        <CommentSection
          comentarios={solicitudActual.comentarios || []}
          solicitudId={String(solicitudActual.id)}
          expedienteId={solicitudActual.expediente?.id ? String(solicitudActual.expediente.id) : undefined}
          isFinalizado={solicitudActual.finalizado}
          variant="modal"
 
        />
      </div>
    </DialogContent>
  );
}