"use client";

import { formatDistanceToNow, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  ChevronDown,
  FileText,
  Link as LinkIcon,
  Paperclip,
  Reply,
} from "lucide-react";
// 💡 CAMBIO: Añadir useState para el control del ReplyForm
import { useState } from "react";
import { toast } from "sonner";
import {
  // Componentes Collapsible para la anidación profunda
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
  type CommentNode,
  formatFechaComentario,
  getUserName,
} from "../ModalComentarioSolicitud";
import { ReplyForm } from "./Respuesta";

// =================================================================================
// 3. COMPONENTE RECURSIVO PARA UN COMENTARIO Y SUS RESPUESTAS
// =================================================================================

interface CommentThreadProps {
  finalizado: boolean;
  comment: CommentNode;
  solicitudId: number;
  depth: number;
}

export const CommentThread = ({
  finalizado,
  comment,
  solicitudId,
  depth,
}: CommentThreadProps) => {
  const nombreUsuario = getUserName(comment.usuario);
  const hasChildren = comment.children.length > 0;
  const isReply = depth > 0;
  const maxDepth = 2; // Profundidad máxima antes de colapsar

  // 💡 CAMBIO: Estado para controlar la apertura de la mini-modal de respuesta
  const [isReplyOpen, setIsReplyOpen] = useState(false);

  // Define el padding para la indentación y el color del borde
  const paddingLeft = depth * 1.5; // Factor de indentación (e.g., 1.5rem por nivel)
  const borderClass = isReply ? `border-l-2 border-gray-200` : "border-l-0";
  const bgColor = depth > 0 ? "hover:bg-gray-50" : "hover:bg-white";

  const commentContent = (
    <div
      className={`py-2 mb-2 last:mb-0 transition-colors rounded-sm ${bgColor}`}
      style={{ paddingLeft: `${paddingLeft}rem` }}
    >
      <div className={`pl-3 ${borderClass}`}>
        {" "}
        {/* Borde y padding inicial */}
        <div className="flex justify-between items-start text-sm">
          {/* Usuario y Avatar */}
          <span className="font-semibold text-gray-800 flex items-center gap-2">
            <div className="size-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {nombreUsuario[0]?.toUpperCase()}
            </div>
            {nombreUsuario}
            {isReply && (
              <span className="text-xs text-primary ml-1 flex items-center gap-1">
                <Reply className="h-3 w-3" />
                Respuesta
              </span>
            )}
          </span>
          {/* Fecha */}
          <span
            className="text-xs text-muted-foreground shrink-0 mt-0.5"
            title={formatFechaComentario(comment.fecha_creacion)}
          >
            {formatDistanceToNow(parseISO(comment.fecha_creacion), {
              addSuffix: true,
              locale: es,
            })}
          </span>
        </div>
        {/* Texto del Comentario y Botón Responder */}
        {}
        <p className="text-sm text-gray-700 whitespace-pre-wrap mt-1 mb-2 flex justify-between items-end">
          <span>{comment.texto}</span>
          {/* 💡 CAMBIO: Usa onClick para abrir el modal controlado */}

          {finalizado === false && (
            <button
              type="button"
              className="ml-4 text-xs font-semibold text-primary/80 hover:text-primary transition-colors flex items-center gap-1 shrink-0"
              onClick={() => setIsReplyOpen(true)}
            >
              <Reply className="h-3 w-3" /> Responder
            </button>
          )}
        </p>
        {/* Anexos */}
        {comment.archivos_anexados && comment.archivos_anexados.length > 0 && (
          <div className="mt-2 pt-2 border-t space-y-2 bg-white rounded-md p-2 shadow-inner">
            <p className="text-xs font-medium text-muted-foreground uppercase flex items-center gap-1">
              <Paperclip className="h-3 w-3" /> Anexos (
              {comment.archivos_anexados.length}):
            </p>
            {comment.archivos_anexados.map((anexo) => (
              <div
                key={anexo.id}
                className="flex items-center justify-between px-2 py-1.5 rounded-md bg-gray-50 border"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-cyan-500 shrink-0" />
                  <span className="text-xs font-medium truncate">
                    {anexo.descripcion}
                  </span>
                </div>
                <a
                  href={anexo.archivo_anexo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline font-medium flex items-center gap-1"
                >
                  <LinkIcon className="h-3 w-3" /> Ver
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Si tiene hijos y la profundidad es alta (a partir de 3er nivel), usamos Collapsible
  if (hasChildren && depth >= maxDepth) {
    return (
      <>
        {commentContent}
        <Collapsible defaultOpen={false} className="w-full">
          <CollapsibleTrigger asChild>
            <button className="text-xs text-blue-600 hover:underline flex items-center ml-auto pr-4 mb-2 -mt-1">
              <ChevronDown className="h-3 w-3 mr-1" />
              Ver {comment.children.length}{" "}
              {comment.children.length === 1 ? "respuesta" : "respuestas"}
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            {comment.children.map((child) => (
              <CommentThread
                finalizado={finalizado}
                key={child.id}
                comment={child}
                solicitudId={solicitudId}
                depth={depth + 1}
              />
            ))}
          </CollapsibleContent>
        </Collapsible>

        {/* 💡 AÑADIDO: Renderizado condicional del modal controlado aquí también */}
        {isReplyOpen && (
          <ReplyForm
            parentComment={comment}
            solicitudId={solicitudId}
            isOpen={isReplyOpen}
            onClose={() => setIsReplyOpen(false)}
          />
        )}
      </>
    );
  }

  // Para comentarios de nivel superior o profundidad baja, se muestran expandidos
  return (
    <>
      {commentContent}
      {/* 💡 AÑADIDO: Renderizado condicional del modal controlado */}
      {isReplyOpen && (
        <ReplyForm
          parentComment={comment}
          solicitudId={solicitudId}
          isOpen={isReplyOpen}
          onClose={() => setIsReplyOpen(false)}
        />
      )}

      {hasChildren && (
        <div className="space-y-1">
          {comment.children.map((child) => (
            <CommentThread
              finalizado={finalizado}
              key={child.id}
              comment={child}
              solicitudId={solicitudId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </>
  );
};
