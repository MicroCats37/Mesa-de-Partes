"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import { MessageSquare, Plus, Send } from "lucide-react";
import type { ComentarioType } from "@/validations/solicitudes";

// Componentes locales
import { CommentDialog } from "./CommentDialog";
import { CommentItem } from "./CommentItem";
import { buildCommentTree } from "./utils";

interface CommentSectionProps {
    /** Lista plana de comentarios (el árbol se construye internamente) */
    comentarios: ComentarioType[];
    /** ID de la solicitud padre */
    solicitudId: string;
    /** ID del expediente (opcional, para invalidar caché de expediente) */
    expedienteId?: string;
    /** Indica si la solicitud está finalizada (deshabilita nuevos comentarios) */
    isFinalizado?: boolean;
    /** Variante de visualización: 'modal' (altura fija) o 'page' (altura flexible) */
    variant?: "modal" | "page";
    /** Altura del contenedor (ej: "500px", "100%", "calc(100vh - 200px)") */
    height?: string;
    /** Mostrar header con título */
    showHeader?: boolean;
    /** Título personalizado para el header */
    headerTitle?: string;
}

/**
 * Componente principal para mostrar comentarios como hilo de conversación.
 * Layout: Header (auto) + ScrollArea (flex-1) + Footer (auto)
 * El footer siempre está visible sin importar la cantidad de comentarios.
 */
export function CommentSection({
    comentarios,
    solicitudId,
    expedienteId,
    isFinalizado = false,
    variant = "page",
    height = "100%",
    showHeader = false,
    headerTitle = "Conversación",
}: CommentSectionProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    // Construir árbol jerárquico de comentarios
    const tree = useMemo(() => buildCommentTree(comentarios || []), [comentarios]);
    const totalComentarios = comentarios?.length || 0;

    // Auto-scroll al fondo cuando se agregan comentarios (suave)
    useEffect(() => {
        if (scrollContainerRef.current && totalComentarios > 0) {
            scrollContainerRef.current.scrollTo({
                top: scrollContainerRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [totalComentarios]);

    const isModal = variant === "modal";

    return (
        <div
            className="flex flex-col bg-transparent overflow-hidden"
            style={{ height }}
        >
            {/* ═══════════════════════════════════════════════════════════════
          HEADER (shrink-0) - Siempre visible arriba
      ═══════════════════════════════════════════════════════════════ */}
            {showHeader && (
                <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-border/50 bg-background/95 backdrop-blur-sm">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center shadow-sm">
                            <MessageSquare className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-foreground leading-tight">{headerTitle}</h3>
                            <p className="text-[10px] text-muted-foreground">
                                {totalComentarios} {totalComentarios === 1 ? "mensaje" : "mensajes"}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════════════════════════
          SCROLL AREA (flex-1) - Toma el espacio disponible
      ═══════════════════════════════════════════════════════════════ */}
            <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3
                   scrollbar-thin scrollbar-thumb-border/50 scrollbar-track-transparent
                   hover:scrollbar-thumb-border/80"
                style={{
                    scrollBehavior: "smooth",
                    minHeight: 0, // Importante para que flex-1 funcione con overflow
                }}
            >
                {tree.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground/60">
                        <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                            <MessageSquare className="w-8 h-8 opacity-40" />
                        </div>
                        <p className="text-sm font-medium">No hay comentarios aún</p>
                        <p className="text-xs mt-1">Sé el primero en iniciar la conversación</p>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {tree.map((node) => (
                            <CommentItem
                                key={node.id}
                                comment={node}
                                solicitudId={solicitudId}
                                expedienteId={expedienteId}
                                isFinalizado={isFinalizado}
                            />
                        ))}
                        {/* Ancla invisible para auto-scroll */}
                        <div ref={bottomRef} className="h-px" />
                    </div>
                )}
            </div>

            {/* ═══════════════════════════════════════════════════════════════
          FOOTER (shrink-0) - Siempre visible abajo
      ═══════════════════════════════════════════════════════════════ */}
            {!isFinalizado && (
                <div className="shrink-0 p-3 border-t border-border/50 bg-background/95 backdrop-blur-sm">
                    <button
                        onClick={() => setIsDialogOpen(true)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl 
                       bg-gradient-to-r from-muted/50 to-muted/30
                       border border-border/60 
                       hover:border-primary/40 hover:from-primary/5 hover:to-primary/10
                       hover:shadow-[0_0_15px_rgba(var(--primary),0.08)]
                       active:scale-[0.99]
                       transition-all duration-200 ease-out group text-left"
                    >
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 
                            flex items-center justify-center text-primary 
                            group-hover:scale-105 group-hover:from-primary/25 group-hover:to-primary/15
                            transition-all duration-200 shadow-sm">
                            <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground/80 group-hover:text-foreground transition-colors">
                                Escribir un comentario...
                            </p>
                            <p className="text-[10px] text-muted-foreground truncate">
                                Click para abrir el editor
                            </p>
                        </div>
                        <div className="shrink-0 w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center
                            opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <Plus className="w-3.5 h-3.5 text-primary" />
                        </div>
                    </button>
                </div>
            )}

            {/* Mensaje de solicitud finalizada */}
            {isFinalizado && (
                <div className="shrink-0 px-4 py-2.5 border-t border-border/30 bg-muted/30">
                    <p className="text-[11px] text-muted-foreground text-center">
                        Solicitud finalizada — No se permiten nuevos comentarios
                    </p>
                </div>
            )}

            {/* Modal para crear nuevo comentario */}
            <CommentDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                solicitudId={solicitudId}
                expedienteId={expedienteId}
            />
        </div>
    );
}
