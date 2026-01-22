"use client";

import { format, formatDistanceToNow, parseISO } from "date-fns";
import { MessageSquare, Send } from "lucide-react";
import { useMemo } from "react";
import type { SubmitHandler } from "react-hook-form";
import { toast } from "sonner"; // Agregamos toast para feedback consistente

import { usePostComentario } from "@/app/dashboard/solicitudes/_hooks/useComentariosSolicitud";
// Imports de utilidad
import { comentarioUI } from "@/app/dashboard/solicitudes/utils/comentarioUI";

// Limpiador lógico

// --- GENERIC COMPONENTS ---
import { GenericForm } from "@/components/general/genericForm/GenericForm";
// --- UI COMPONENTS ---
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// --- LOGIC, TYPES & UTILS ---
import {
  type ComentarioType,
  type ComentarioCreateForm,
  ComentarioFormCreateSchema,
  type SolicitudCard,
} from "@/validations/solicitudes";
import { CommentThread } from "./ComentarioRespuesta/Comentarios";
import { AnexosManager } from "@/components/general/anexos/AnexosManager";
import { prepareAnexosPayload } from "@/utils/FormPermissions/FormAnexos/formDataBuilderRoot";
import { buildApiPayload } from "@/utils/root";

// --- INTERFACES ---
interface ModalComentariosSolicitudProps {
  solicitudActual: SolicitudCard;
}

export interface CommentNode extends ComentarioType {
  children: CommentNode[];
}

export const formatFechaComentario = (dateString: string) => {
  const date = parseISO(dateString);
  const distance = formatDistanceToNow(date, { addSuffix: true });
  const fullDate = format(date, "d MMM yyyy 'a las' HH:mm:ss", {});
  return `${distance} (${fullDate})`;
};

// Helper para construir el árbol (con soporte de String ID)
const buildCommentTree = (flatComments: ComentarioType[]): CommentNode[] => {
  const map: Record<string, CommentNode> = {};
  const tree: CommentNode[] = [];

  // 1. Inicializar mapa
  flatComments.forEach((comment) => {
    map[String(comment.id)] = { ...comment, children: [] };
  });

  // 2. Construir relaciones
  flatComments.forEach((comment) => {
    const currentId = String(comment.id);
    const parentId = comment.parent ? String(comment.parent) : null;

    if (parentId && map[parentId]) {
      map[parentId].children.push(map[currentId]);
    } else {
      tree.push(map[currentId]);
    }
  });

  // 3. Ordenar
  const sortRecursive = (nodes: CommentNode[]) => {
    nodes.sort(
      (a, b) =>
        parseISO(b.fecha_creacion).getTime() -
        parseISO(a.fecha_creacion).getTime(),
    );
    nodes.forEach((node) => {
      if (node.children.length > 0) {
        sortRecursive(node.children);
      }
    });
  };

  sortRecursive(tree);
  return tree;
};

export default function ModalComentariosSolicitud({
  solicitudActual,
}: ModalComentariosSolicitudProps) {
  const postComentarioMutation = usePostComentario(String(solicitudActual.id));

  // Construir árbol de comentarios
  const commentTree = useMemo(() => {
    const commentsMapeados = (solicitudActual.comentarios || []).map((c) => ({
      ...c,
      parent: c.parent ?? null,
      archivos_anexados: c.anexos ?? [],
    })) as unknown as ComentarioType[];

    return buildCommentTree(commentsMapeados);
  }, [solicitudActual.comentarios]);

  // 1. Datos Iniciales
  const initialData = useMemo(
    () => ({
      texto: "",
      anexos: [],
    }),
    [],
  );

  // 2. Submit Handler Refactorizado
  const handleSubmit: SubmitHandler<ComentarioCreateForm> = async (values) => {
    try {
      // A. Objeto Lógico Base
      const payloadData: any = {
        solicitud: String(solicitudActual.id),
        texto: values.texto,
      };

      // B. Procesar Anexos (Limpieza lógica: action, file, description)
      if (values.anexos && values.anexos.length > 0) {
        payloadData.anexos = prepareAnexosPayload(values.anexos);
      } else {
        payloadData.anexos = []; // Aseguramos array vacío
      }

      // C. Construcción Automática (JSON o FormData blindado)
      const finalPayload = buildApiPayload(payloadData);

      // D. Enviar
      await postComentarioMutation.mutateAsync(finalPayload as any);

    } catch (error) {
      console.error("Error al publicar comentario:", error);
      toast.error("Hubo un error al enviar el comentario.");
    }
  };

  return (
    <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
      <DialogHeader className="p-6 border-b bg-background z-10">
        <DialogTitle className="flex items-center gap-2 text-xl">
          <MessageSquare className="h-5 w-5 text-primary" />
          Solicitud N° {solicitudActual.id_publico || solicitudActual.id}
        </DialogTitle>
        <DialogDescription>
          Hilo de conversación y seguimiento.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 overflow-y-auto bg-muted/10 p-6">
        <div className="space-y-6">
          {commentTree.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground flex flex-col items-center gap-2">
              <MessageSquare className="h-10 w-10 opacity-20" />
              <p className="text-sm">Aún no hay comentarios registrados.</p>
            </div>
          ) : (
            commentTree.map((comment) => (
              <CommentThread
                key={comment.id}
                finalizado={solicitudActual.finalizado}
                comment={comment}
                solicitudId={String(solicitudActual.id)}
                depth={0}
              />
            ))
          )}
        </div>
      </div>

      {!solicitudActual.finalizado && (
        <div className="p-4 bg-background border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
          <div className="flex items-center gap-2 mb-3 text-sm font-bold text-primary uppercase tracking-wide px-1">
            <Send className="w-4 h-4" /> Nuevo Comentario
          </div>

          <GenericForm<ComentarioCreateForm>
            schema={ComentarioFormCreateSchema}
            initialData={initialData}
            formSections={comentarioUI}
            onSubmit={handleSubmit}
            isLoading={postComentarioMutation.isPending}
            submitButtonText="Publicar Mensaje"
            // Inyectamos AnexosManager
            customFields={{
              anexos: (methods) => (
                <div className="mt-2">
                  <AnexosManager
                    control={methods.control}
                    name="anexos"
                    label="Adjuntar archivos (Opcional)"
                  />
                </div>
              ),
            }}
          />
        </div>
      )}
    </DialogContent>
  );
}