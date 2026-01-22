"use client";

import { MessageSquare, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  type ComentarioType, 
  type SolicitudCard 
} from "@/validations/solicitudes";

// Importamos lo que acabamos de crear
import { CommentDialog } from "./CommentDialog";
import { CommentItem } from "./CommentItem";
import { parseISO } from "date-fns";

// Interfaz necesaria para el árbol
export interface CommentNode extends ComentarioType {
  children: CommentNode[];
}

// Helper para armar el árbol (lo sacamos del componente para que no se recree)
const buildTree = (flatComments: ComentarioType[]): CommentNode[] => {
  const map: Record<string, CommentNode> = {};
  const tree: CommentNode[] = [];

  flatComments.forEach(c => map[String(c.id)] = { ...c, children: [] });

  flatComments.forEach(c => {
    const node = map[String(c.id)];
    if (c.parent && map[String(c.parent)]) {
      map[String(c.parent)].children.push(node);
    } else {
      tree.push(node);
    }
  });

  // Ordenar: Más nuevos primero
  const sortNodes = (nodes: CommentNode[]) => {
    nodes.sort((a, b) => parseISO(b.fecha_creacion).getTime() - parseISO(a.fecha_creacion).getTime());
    nodes.forEach(n => sortNodes(n.children));
  };
  
  sortNodes(tree);
  return tree;
};

interface CommentSectionProps {
  comentarios: ComentarioType[];
  solicitudId: number | string;
  isFinalizado?: boolean;
}

export function CommentSection({ comentarios, solicitudId, isFinalizado }: CommentSectionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Construimos el árbol
  const tree = useMemo(() => buildTree(comentarios || []), [comentarios]);

  return (
    <div className="flex flex-col h-full bg-transparent relative">
      
      {/* 1. Área de Scroll para los comentarios */}
      <ScrollArea className="flex-1 px-1 pr-3 -mr-3">
        {tree.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground/50 border-2 border-dashed border-border/50 rounded-xl m-2">
              <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm font-medium">No hay comentarios aún</p>
              <p className="text-xs">Inicia la conversación</p>
           </div>
        ) : (
          <div className="py-2 pb-20"> {/* Padding bottom extra para no tapar el botón flotante */}
            {tree.map((node) => (
              <CommentItem 
                key={node.id} 
                comment={node} 
                solicitudId={solicitudId}
                isFinalizado={isFinalizado}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* 2. Botón "Nuevo Comentario" (Estilo Input Falso) */}
      {/* Este div se queda pegado abajo del contenedor padre */}
      {!isFinalizado && (
        <div className="pt-4 mt-auto bg-background/80 backdrop-blur-sm sticky bottom-0 z-10">
          <button
            onClick={() => setIsDialogOpen(true)}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/30 hover:bg-muted/60 hover:border-primary/30 transition-all group text-left"
          >
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
               <Plus className="w-5 h-5" />
            </div>
            <div className="flex-1">
               <p className="text-sm font-medium text-foreground/80">Escribir un comentario...</p>
               <p className="text-[10px] text-muted-foreground">Click para abrir editor y adjuntar archivos</p>
            </div>
          </button>
        </div>
      )}

      {/* 3. El Modal Principal (Crear desde cero) */}
      <CommentDialog 
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        solicitudId={solicitudId}
      />
    </div>
  );
}