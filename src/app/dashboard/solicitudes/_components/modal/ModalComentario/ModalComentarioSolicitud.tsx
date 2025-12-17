"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  ChevronDown,
  FileText,
  Link as LinkIcon,
  Loader2,
  MessageSquare,
  Paperclip,
  Plus,
  Reply,
  Send,
  Trash2,
  User,
} from "lucide-react";
// 💡 CAMBIO: Añadir useState para el control del ReplyForm
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  // Componentes Collapsible para la anidación profunda
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// --- IMPORTACIONES DE TUS SCHEMAS ---
import {
  type Comentario,
  type ComentarioCreate,
  ComentarioFormCreateSchema,
  type Solicitud,
} from "@/validations/solicitudes";
import { usePostComentario } from "../../../_hooks/useComentariosSolicitud";
import { CommentThread } from "./ComentarioRespuesta/Comentarios";

// Interfaz SIN setOpen (removiendo el control programático)
export interface ModalComentariosSolicitudProps {
  solicitudActual: Solicitud;
}

// Interfaz para la estructura del árbol de comentarios
export interface CommentNode extends Comentario {
  children: CommentNode[];
}

// =================================================================================
// 1. FUNCIONES AUXILIARES
// =================================================================================

export const formatFechaComentario = (dateString: string) => {
  const date = parseISO(dateString);
  const distance = formatDistanceToNow(date, { addSuffix: true, locale: es });
  const fullDate = format(date, "d MMM yyyy 'a las' HH:mm:ss", { locale: es });
  return `${distance} (${fullDate})`;
};

export const getUserName = (user: Comentario["usuario"]) => {
  const fullName = (user.first_name || "") + " " + (user.last_name || "");
  return fullName.trim() || user.username;
};

// Función para transformar la lista plana en un árbol jerárquico
const buildCommentTree = (flatComments: Comentario[]): CommentNode[] => {
  const map: Record<number, CommentNode> = {};
  const tree: CommentNode[] = [];

  flatComments.forEach((comment) => {
    map[comment.id] = { ...comment, children: [] };
  });

  flatComments.forEach((comment) => {
    if (comment.parent && map[comment.parent]) {
      map[comment.parent].children.push(map[comment.id]);
    } else {
      tree.push(map[comment.id]); // Comentario de nivel superior
    }
  });

  // Función para ordenar recursivamente por fecha (el más reciente primero)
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

// =================================================================================
// 4. COMPONENTE PRINCIPAL (ModalComentariosSolicitud)
// =================================================================================

export default function ModalComentariosSolicitud({
  solicitudActual,
}: ModalComentariosSolicitudProps) {
  const postComentarioMutation = usePostComentario(solicitudActual.id);
  const isLoading = postComentarioMutation.isPending;

  const commentTree = buildCommentTree(
    (solicitudActual.comentarios || []).map((comment) => ({
      ...comment,
      parent: comment.parent ?? null,
      archivos_anexados: comment.archivos_anexados.map((anexo) => ({
        ...anexo,
        descripcion: anexo.descripcion ?? "",
      })),
    })),
  );

  const form = useForm<ComentarioCreate>({
    resolver: zodResolver(ComentarioFormCreateSchema),
    defaultValues: {
      texto: "",
      archivos_anexados: [],
    },
  });

  const {
    fields: archivoFields,
    append: appendArchivo,
    remove: removeArchivo,
  } = useFieldArray({
    control: form.control,
    name: "archivos_anexados",
  });

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      form.setValue(`archivos_anexados.${index}.archivo`, file as any, {
        shouldValidate: true,
      });
    }
  };

  // --- FUNCIÓN SUBMIT (Para comentario de nivel superior) ---
  const onSubmit = (values: ComentarioCreate) => {
    const formData = new FormData();

    formData.append("solicitud", solicitudActual.id.toString());
    formData.append("texto", values.texto);

    const validAnexos = values.archivos_anexados?.filter(
      (anexo) =>
        anexo.archivo instanceof File && anexo.descripcion.trim() !== "",
    );

    if (validAnexos && validAnexos.length > 0) {
      validAnexos.forEach((anexo) => {
        formData.append("archivos_anexados", anexo.archivo, anexo.archivo.name);
        formData.append("archivos_anexados_descripciones", anexo.descripcion);
      });
    }

    postComentarioMutation.mutate(formData, {
      onSuccess: () => {
        form.reset();
        toast.success("Comentario publicado con éxito y datos actualizados.");
        // El Dialog de nivel superior sigue usando DialogTrigger asChild y se cierra desde fuera.
      },
    });
  };
  // ------------------------------------------------------------------

  return (
    <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0">
      <DialogHeader className="p-6 pb-0">
        <DialogTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          Comentarios Solicitud N°{" "}
          {solicitudActual.expediente.id_publico || solicitudActual.id}
        </DialogTitle>
        <DialogDescription>
          Historial de seguimiento y respuestas anidadas del expediente.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 overflow-y-auto space-y-6">
        {/* --- VISUALIZACIÓN DE COMENTARIOS (Hilo de Comentarios) --- */}
        <div className="bg-card/50 px-6 py-4 border-b">
          <h3 className="text-sm font-bold uppercase flex items-center gap-2 text-gray-700 mb-4">
            Historial de Comentarios ({solicitudActual.comentarios.length})
          </h3>
          <div className="max-h-full overflow-y-auto pr-2">
            {commentTree.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aún no hay comentarios</p>
              </div>
            ) : (
              // Renderizar el árbol
              commentTree.map((comment) => (
                <CommentThread
                  finalizado={solicitudActual.finalizado}
                  key={comment.id}
                  comment={comment}
                  solicitudId={solicitudActual.id}
                  depth={0}
                />
              ))
            )}
          </div>
        </div>

        {/* --- FORMULARIO PARA NUEVO COMENTARIO (Nivel Superior) --- */}
        {solicitudActual.finalizado === false && (
          <div className="p-6 pt-0">
            <div className="border border-primary/20 shadow-lg rounded-xl p-4">
              <div className="pb-3 border-b mb-4" id="comentario-form">
                <h3 className="text-base font-semibold flex items-center gap-2 text-primary">
                  <Send className="h-4 w-4" />
                  Publicar Comentario (Nivel Superior)
                </h3>
              </div>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  {/* Campo de Texto del Comentario */}
                  <FormField
                    control={form.control}
                    name="texto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Comentario *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Escriba un nuevo comentario de seguimiento aquí..."
                            className="resize-none h-20"
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Archivos Anexados (Field Array) */}
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between items-center">
                      <FormLabel className="text-sm flex items-center gap-1">
                        <Paperclip className="h-3 w-3" />
                        Archivos Adjuntos -{" "}
                        <span className="text-xs font-normal text-muted-foreground ml-1">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          appendArchivo({
                            archivo: undefined,
                            descripcion: "",
                          } as any)
                        }
                        className="gap-1.5 h-8 bg-transparent"
                        disabled={isLoading}
                      >
                        <Plus className="h-3.5 w-3.5" /> Agregar Archivo
                      </Button>
                    </div>

                    {archivoFields.map((field, index) => (
                      <div
                        key={field.id}
                        className="flex gap-3 items-start p-3 border rounded-lg bg-white"
                      >
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Descripción del Archivo */}
                          <FormField
                            control={form.control}
                            name={`archivos_anexados.${index}.descripcion`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs font-medium">
                                  Descripción
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    placeholder="Describa el anexo..."
                                    className="h-9 text-sm"
                                    disabled={isLoading}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {/* Input de Archivo */}
                          <FormField
                            control={form.control}
                            name={`archivos_anexados.${index}.archivo`}
                            render={() => (
                              <FormItem>
                                <FormLabel className="text-xs font-medium">
                                  Archivo
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="file"
                                    className="h-9 text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:font-medium file:bg-gray-100 file:text-gray-700"
                                    onChange={(e) => handleFileChange(e, index)}
                                    disabled={isLoading}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 mt-6 h-9 w-9"
                          onClick={() => removeArchivo(index)}
                          disabled={isLoading}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Botones de Footer dentro del Form */}
                  <div className="flex justify-end gap-3 pt-4 border-t">
                    {/* Botón de cerrar, mantiene DialogTrigger asChild */}
                    <DialogTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isLoading}
                      >
                        Cerrar
                      </Button>
                    </DialogTrigger>
                    <Button
                      type="submit"
                      disabled={isLoading || form.watch("texto").trim() === ""}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Publicando...
                        </>
                      ) : (
                        "Publicar Comentario"
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </div>
        )}
      </div>
    </DialogContent>
  );
}
