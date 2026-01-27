"use client";

import { useState } from "react";
import { Reply, Paperclip, ChevronDown } from "lucide-react";
// UI
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
// Utils
import { getUserName } from "@/utils/functions/getUserName";
import { formatRelativeTime, type CommentNode } from "./utils";
import { CommentDialog } from "./CommentDialog";

interface CommentItemProps {
    comment: CommentNode;
    solicitudId: string;
    expedienteId?: string;
    depth?: number;
    isFinalizado?: boolean;
    maxDepth?: number;
}

/**
 * Componente recursivo para renderizar un comentario y sus respuestas.
 * Soporta hilos anidados hasta maxDepth niveles.
 */
export function CommentItem({
    comment,
    solicitudId,
    expedienteId,
    depth = 0,
    isFinalizado = false,
    maxDepth = 3,
}: CommentItemProps) {
    const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
    const [isChildrenOpen, setIsChildrenOpen] = useState(depth < 2); // Auto-expand primeros 2 niveles

    const hasChildren = comment.children.length > 0;
    const isReply = depth > 0;
    const nombreUsuario = getUserName(comment.usuario);
    const initials = nombreUsuario[0]?.toUpperCase() || "?";

    // Estilos según profundidad
    const marginLeft = depth > 0 ? depth * 1.25 : 0;
    const bgClass = isReply ? "bg-muted/10" : "bg-card";
    const borderClass = isReply ? "border-l-2 border-primary/20" : "";

    return (
        <>
            {/* Contenedor del Comentario */}
            <div
                className={`group relative py-3 px-4 mb-2 rounded-lg transition-colors ${bgClass} hover:bg-muted/20`}
                style={{ marginLeft: `${marginLeft}rem` }}
            >
                {/* Header: Avatar + Nombre + Fecha */}
                <div className={`${borderClass} ${isReply ? "pl-3" : ""}`}>
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2.5">
                            <Avatar className="h-8 w-8 border border-primary/20 shadow-sm">
                                <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-sm text-foreground">
                                        {nombreUsuario}
                                    </span>
                                    {isReply && (
                                        <span className="text-[9px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm border border-border hidden sm:inline-flex items-center gap-1">
                                            <Reply className="h-2.5 w-2.5" /> Respuesta
                                        </span>
                                    )}
                                </div>
                                <span className="text-[10px] text-muted-foreground">
                                    {formatRelativeTime(comment.fecha_creacion)}
                                </span>
                            </div>
                        </div>

                        {/* Botón Responder */}
                        {!isFinalizado && (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => setIsReplyDialogOpen(true)}
                                title="Responder"
                            >
                                <Reply className="h-3.5 w-3.5" />
                            </Button>
                        )}
                    </div>

                    {/* Texto del Comentario */}
                    <div className="mt-2 pl-[2.6rem] text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                        {comment.texto}
                    </div>

                    {/* Anexos */}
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
            </div>

            {/* Hijos (Respuestas Anidadas) */}
            {hasChildren && (
                <>
                    {depth >= maxDepth ? (
                        // Colapsar si excede maxDepth
                        <Collapsible open={isChildrenOpen} onOpenChange={setIsChildrenOpen}>
                            <CollapsibleTrigger asChild>
                                <button
                                    className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center gap-1 mb-2 ml-4 transition-colors"
                                    style={{ marginLeft: `${marginLeft + 1}rem` }}
                                >
                                    <ChevronDown
                                        className={`h-3 w-3 transition-transform ${isChildrenOpen ? "rotate-180" : ""}`}
                                    />
                                    {isChildrenOpen ? "Ocultar" : "Ver"} {comment.children.length}{" "}
                                    {comment.children.length === 1 ? "respuesta" : "respuestas"}
                                </button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="animate-in slide-in-from-top-2 fade-in duration-200">
                                {comment.children.map((child) => (
                                    <CommentItem
                                        key={child.id}
                                        comment={child}
                                        solicitudId={solicitudId}
                                        expedienteId={expedienteId}
                                        depth={depth + 1}
                                        isFinalizado={isFinalizado}
                                        maxDepth={maxDepth}
                                    />
                                ))}
                            </CollapsibleContent>
                        </Collapsible>
                    ) : (
                        // Mostrar directamente si no excede
                        <div className="relative">
                            {/* Línea vertical de hilo */}
                            {depth === 0 && (
                                <div className="absolute left-[1.4rem] top-0 bottom-2 w-px bg-border/40" />
                            )}
                            {comment.children.map((child) => (
                                <CommentItem
                                    key={child.id}
                                    comment={child}
                                    solicitudId={solicitudId}
                                    expedienteId={expedienteId}
                                    depth={depth + 1}
                                    isFinalizado={isFinalizado}
                                    maxDepth={maxDepth}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Modal de Respuesta */}
            {isReplyDialogOpen && (
                <CommentDialog
                    isOpen={isReplyDialogOpen}
                    onClose={() => setIsReplyDialogOpen(false)}
                    solicitudId={solicitudId}
                    expedienteId={expedienteId}
                    parentComment={comment}
                />
            )}
        </>
    );
}
