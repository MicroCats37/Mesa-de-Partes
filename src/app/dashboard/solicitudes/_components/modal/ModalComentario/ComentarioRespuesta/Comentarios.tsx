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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { getUserName } from "@/utils/functions/getUserName";
import {
  type CommentNode,
  formatFechaComentario,
} from "../ModalComentarioSolicitud";
import { ReplyForm } from "./Respuesta";

interface CommentThreadProps {
  finalizado: boolean;
  comment: CommentNode;
  solicitudId: string; // 💡 string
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
  const maxDepth = 2;

  const [isReplyOpen, setIsReplyOpen] = useState(false);

  const paddingLeft = depth * 1.25;
  const borderClass = isReply ? "border-l-2 border-border" : "border-l-0";
  const containerBg = isReply
    ? "bg-muted/10 hover:bg-muted/20"
    : "bg-card hover:bg-muted/5";

  const commentContent = (
    <div
      className={`py-3 mb-2 last:mb-0 transition-colors rounded-lg ${containerBg}`}
      style={{ marginLeft: `${paddingLeft}rem` }}
    >
      <div className={`pl-3 ${borderClass}`}>
        <div className="flex justify-between items-start text-sm">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-7 w-7 border border-primary/20">
              <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                {nombreUsuario[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground text-xs sm:text-sm">
                  {nombreUsuario}
                </span>
                {isReply && (
                  <span className="text-[9px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm border border-border hidden sm:inline-flex items-center gap-1">
                    <Reply className="h-2.5 w-2.5" /> Respuesta
                  </span>
                )}
              </div>
              <span
                className="text-[10px] text-muted-foreground font-medium"
                title={formatFechaComentario(comment.fecha_creacion)}
              >
                {formatDistanceToNow(parseISO(comment.fecha_creacion), {
                  addSuffix: true,
                  locale: es,
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-2 pl-[2.8rem] pr-2">
          <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
            {comment.texto}
          </p>

          {!finalizado && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 mt-2 text-xs text-muted-foreground hover:text-primary hover:bg-primary/5 -ml-2"
              onClick={() => setIsReplyOpen(true)}
            >
              <Reply className="h-3 w-3 mr-1.5" /> Responder
            </Button>
          )}
        </div>

        {comment.anexos && comment.anexos.length > 0 && (
          <div className="mt-3 ml-[2.8rem] pt-2 border-t border-dashed border-border/60">
            <p className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1.5 mb-2">
              <Paperclip className="h-3 w-3" /> Adjuntos (
              {comment.anexos.length})
            </p>
            <div className="grid gap-2">
              {comment.anexos.map((anexo) => (
                <div
                  key={anexo.id}
                  className="flex items-center justify-between px-3 py-2 rounded-md bg-background border border-border hover:border-primary/30 transition-all group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 bg-muted rounded-md text-muted-foreground group-hover:text-primary transition-colors">
                      <FileText className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-xs font-medium truncate text-foreground/80 group-hover:text-foreground">
                      {anexo.descripcion || "Documento adjunto"}
                    </span>
                  </div>
                  <a
                    href={anexo.archivo_anexo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-semibold text-primary bg-primary/5 hover:bg-primary/10 border border-primary/10 px-2 py-1 rounded flex items-center gap-1 transition-colors"
                  >
                    <LinkIcon className="h-3 w-3" /> Abrir
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // LOGICA RECURSIVA SIMPLIFICADA
  if (hasChildren && depth >= maxDepth) {
    return (
      <div className="relative">
        {commentContent}
        {isReplyOpen && (
          <ReplyForm
            parentComment={comment}
            solicitudId={solicitudId}
            isOpen={isReplyOpen}
            onClose={() => setIsReplyOpen(false)}
          />
        )}
        <Collapsible defaultOpen={false} className="w-full">
          <CollapsibleTrigger asChild>
            <button className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center ml-14 mb-3 transition-colors group">
              <div className="w-4 h-4 rounded-full bg-muted flex items-center justify-center mr-1.5 group-hover:bg-primary/10">
                <ChevronDown className="h-3 w-3" />
              </div>
              Ver {comment.children.length}{" "}
              {comment.children.length === 1 ? "respuesta" : "respuestas"}
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent className="animate-in slide-in-from-top-2 fade-in duration-200">
            {comment.children.map((child) => (
              <CommentThread
                key={child.id}
                finalizado={finalizado}
                comment={child}
                solicitudId={solicitudId}
                depth={depth + 1}
              />
            ))}
          </CollapsibleContent>
        </Collapsible>
      </div>
    );
  }

  return (
    <div className="relative">
      {commentContent}
      {isReplyOpen && (
        <ReplyForm
          parentComment={comment}
          solicitudId={solicitudId}
          isOpen={isReplyOpen}
          onClose={() => setIsReplyOpen(false)}
        />
      )}
      {hasChildren && (
        <div className="space-y-1 relative pt-1">
          {depth === 0 && (
            <div className="absolute left-[1.6rem] top-0 bottom-4 w-px bg-border/40" />
          )}
          {comment.children.map((child) => (
            <CommentThread
              key={child.id}
              finalizado={finalizado}
              comment={child}
              solicitudId={solicitudId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
