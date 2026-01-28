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
    <DialogContent className="w-full sm:max-w-xl h-[100dvh] sm:h-[80vh] flex flex-col p-0 gap-0 overflow-hidden bg-background">
      <DialogHeader className="px-4 py-4 sm:px-6 sm:py-5 border-b bg-background z-10 shrink-0">
        <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
          <MessageSquare className="h-5 w-5 text-primary" />
          Solicitud N° {solicitudActual.id_publico || solicitudActual.id}
        </DialogTitle>
        <DialogDescription className="text-xs sm:text-sm">
          Hilo de conversación y seguimiento.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 overflow-hidden bg-slate-50 relative">
        <div className="absolute inset-0 flex flex-col">
          <CommentSection
            comentarios={solicitudActual.comentarios || []}
            solicitudId={String(solicitudActual.id)}
            expedienteId={solicitudActual.expediente?.id ? String(solicitudActual.expediente.id) : undefined}
            isFinalizado={solicitudActual.finalizado}
            variant="modal"
            showHeader={false}
          />
        </div>
      </div>
    </DialogContent>
  );
}