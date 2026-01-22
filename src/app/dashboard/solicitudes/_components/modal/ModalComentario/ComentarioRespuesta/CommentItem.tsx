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
import { useState } from "react";
// UI
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
// UTILS & TYPES
import { getUserName } from "@/utils/functions/getUserName"; // O define la interfaz aquí
import { CommentDialog } from "./CommentDialog";
import { CommentNode } from "../ModalComentarioSolicitud";

interface CommentItemProps {
  comment: CommentNode;
  solicitudId: string | number;
  depth?: number;
  isFinalizado?: boolean;
}

export const CommentItem = ({
  comment,
  solicitudId,
  depth = 0,
  isFinalizado = false,
}: CommentItemProps) => {
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [isCollapsedOpen, setIsCollapsedOpen] = useState(false);

  const hasChildren = comment.children.length > 0;
  const isReply = depth > 0;
  const nombreUsuario = getUserName(comment.usuario);
  
  // Estilos según profundidad
  const paddingLeft = depth > 0 ? 1.5 : 0; // Rem units for indentation
  
  return (
    <>
      <div 
        className={`group relative mb-3 transition-all ${depth > 0 ? "mt-2" : ""}`}
        style={{ marginLeft: `${paddingLeft}rem` }}
      >
        {/* Línea conectora visual para respuestas */}
        {depth > 0 && (
          <div className="absolute -left-[1.5rem] top-4 w-[1.2rem] h-[1px] bg-border/60 rounded-l-md" />
        )}
        
        {/* TARJETA DEL COMENTARIO */}
        <div className={`
          p-3 rounded-xl border transition-colors relative
          ${isReply ? "bg-muted/10 border-border/50" : "bg-card border-border hover:border-primary/20"}
        `}>
          
          {/* Header del Comentario */}
          <div className="flex justify-between items-start gap-3">
            <div className="flex items-center gap-2.5">
              <Avatar className="h-8 w-8 border border-background shadow-sm">
                <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                  {nombreUsuario[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-foreground">
                    {nombreUsuario}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatDistanceToNow(parseISO(comment.fecha_creacion), {
                       addSuffix: true, 
                       locale: es 
                    })}
                  </span>
                </div>
                {comment.usuario.area && (
                  <p className="text-[10px] text-muted-foreground/80 leading-none mt-0.5">
                    {comment.usuario.area.nombre}
                  </p>
                )}
              </div>
            </div>

            {/* Botón Responder (Solo si no está finalizado) */}
            {!isFinalizado && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => setIsReplyModalOpen(true)}
                title="Responder"
              >
                <Reply className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {/* Contenido Texto */}
          <div className="mt-2 pl-[2.6rem] text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
            {comment.texto}
          </div>

          {/* Adjuntos */}
          {comment.anexos && comment.anexos.length > 0 && (
            <div className="mt-3 ml-[2.6rem] flex flex-wrap gap-2">
              {comment.anexos.map((anexo) => (
                <a
                  key={anexo.id}
                  href={anexo.archivo_anexo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background border border-border text-[11px] font-medium text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
                >
                  <Paperclip className="h-3 w-3" />
                  {anexo.descripcion || "Adjunto"}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Modal de Respuesta (Se abre al clickear responder) */}
        {isReplyModalOpen && (
           <CommentDialog 
              isOpen={isReplyModalOpen}
              onClose={() => setIsReplyModalOpen(false)}
              solicitudId={solicitudId}
              parentComment={comment}
           />
        )}
      </div>

      {/* Renderizado Recursivo de Hijos */}
      {hasChildren && (
        <div className="relative">
            {/* Línea vertical de hilo */}
            <div className="absolute left-[1.5rem] top-0 bottom-0 w-px bg-border/30" 
                 style={{ left: `${(depth * 1.5) + 1.5}rem` }} // Ajuste dinámico
            />
            
            {comment.children.map((child) => (
              <CommentItem
                key={child.id}
                comment={child}
                solicitudId={solicitudId}
                depth={depth + 1}
                isFinalizado={isFinalizado}
              />
            ))}
        </div>
      )}
    </>
  );
};