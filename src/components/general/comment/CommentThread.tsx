// =========================================================
// COMPONENTE HELPER: HILO DE COMENTARIOS (Recursivo/Arbol)
// =========================================================
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SolicitudCard } from "@/validations/solicitudes";
import { useMemo } from "react";
import { Paperclip } from "lucide-react";

// Tipo auxiliar para el árbol de comentarios
type ComentarioTree = SolicitudCard["comentarios"][0] & {
  children: ComentarioTree[];
};

export function CommentThread({
  comentarios,
}: {
  comentarios: SolicitudCard["comentarios"];
}) {
  // 1. Convertir lista plana a árbol
  const commentTree = useMemo(() => {
    // CAMBIO CLAVE: Map<string, ...> para soportar IDs de texto
    const map = new Map<string, ComentarioTree>();
    const roots: ComentarioTree[] = [];

    // Inicializar mapa
    comentarios.forEach((c) => {
      // Aseguramos que el ID se trate como string
      map.set(String(c.id), { ...c, children: [] });
    });

    // Construir jerarquía
    comentarios.forEach((c) => {
      const node = map.get(String(c.id));
      
      // Verificamos si tiene padre (y que no sea null/undefined)
      if (c.parent) {
        // Buscamos al padre usando el ID como string
        const parent = map.get(String(c.parent));
        if (parent && node) {
          parent.children.push(node);
        } else if (node) {
            // Si tiene padre pero no lo encontramos en la lista (caso borde), lo tratamos como raíz
            roots.push(node);
        }
      } else if (node) {
        roots.push(node);
      }
    });

    // Ordenar por fecha (más antiguos primero arriba, para leer cronológicamente)
    return roots.sort(
      (a, b) =>
        new Date(a.fecha_creacion).getTime() -
        new Date(b.fecha_creacion).getTime(),
    );
  }, [comentarios]);

  if (commentTree.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground text-sm">
        No hay comentarios en esta solicitud.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {commentTree.map((rootComment) => (
        <CommentItem key={rootComment.id} comment={rootComment} level={0} />
      ))}
    </div>
  );
}

function CommentItem({
  comment,
  level,
}: {
  comment: ComentarioTree;
  level: number;
}) {
  return (
    <div
      className={`relative ${level > 0 ? "ml-6 mt-3 pl-4 border-l-2 border-border/50" : ""}`}
    >
      <div className="flex gap-3">
        <Avatar className="w-8 h-8 mt-1 border border-border">
          <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
            {comment.usuario.first_name?.[0]}
            {comment.usuario.last_name?.[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-foreground">
                {comment.usuario.first_name} {comment.usuario.last_name}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {format(new Date(comment.fecha_creacion), "dd MMM HH:mm", {
                  locale: es,
                })}
              </span>
            </div>
          </div>

          <div className="text-sm text-foreground/90 bg-muted/40 p-3 rounded-lg rounded-tl-none border border-border/50">
            <p className="whitespace-pre-wrap">{comment.texto}</p>
          </div>

          {/* Archivos adjuntos al comentario */}
          {comment.anexos &&
            comment.anexos.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {comment.anexos.map((file) => (
                  <a
                    key={file.id}
                    href={file.archivo_anexo} // Asegúrate que tu tipo tenga esta propiedad
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[10px] font-medium text-primary bg-primary/5 border border-primary/10 px-2 py-1 rounded hover:bg-primary/10 transition-colors"
                  >
                    <Paperclip className="w-3 h-3" />
                    {file.descripcion || "Adjunto"}
                  </a>
                ))}
              </div>
            )}
        </div>
      </div>

      {/* Recursividad para hijos */}
      {comment.children.length > 0 && (
        <div className="mt-2">
          {comment.children
            .sort(
              (a, b) =>
                new Date(a.fecha_creacion).getTime() -
                new Date(b.fecha_creacion).getTime(),
            )
            .map((child) => (
              <CommentItem key={child.id} comment={child} level={level + 1} />
            ))}
        </div>
      )}
    </div>
  );
}