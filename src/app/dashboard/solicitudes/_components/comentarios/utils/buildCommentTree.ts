import { parseISO } from "date-fns";
import type { ComentarioType } from "@/validations/solicitudes";

/**
 * Nodo del árbol de comentarios con hijos
 */
export interface CommentNode extends ComentarioType {
    children: CommentNode[];
}

/**
 * Construye un árbol jerárquico de comentarios a partir de una lista plana.
 * Los comentarios raíz (sin parent) se colocan en el nivel superior.
 * Los comentarios con parent se anidan bajo su padre correspondiente.
 * El resultado se ordena por fecha (más recientes primero).
 */
export function buildCommentTree(flatComments: ComentarioType[]): CommentNode[] {
    const map: Record<string, CommentNode> = {};
    const tree: CommentNode[] = [];

    // 1. Inicializar mapa de nodos
    flatComments.forEach((comment) => {
        map[String(comment.id)] = { ...comment, children: [] };
    });

    // 2. Construir relaciones padre-hijo
    flatComments.forEach((comment) => {
        const currentId = String(comment.id);
        const parentId = comment.parent ? String(comment.parent) : null;

        if (parentId && map[parentId]) {
            map[parentId].children.push(map[currentId]);
        } else {
            tree.push(map[currentId]);
        }
    });

    // 3. Ordenar recursivamente (más recientes primero)
    const sortRecursive = (nodes: CommentNode[]) => {
        nodes.sort(
            (a, b) =>
                parseISO(b.fecha_creacion).getTime() -
                parseISO(a.fecha_creacion).getTime()
        );
        nodes.forEach((node) => {
            if (node.children.length > 0) {
                sortRecursive(node.children);
            }
        });
    };

    sortRecursive(tree);
    return tree;
}
