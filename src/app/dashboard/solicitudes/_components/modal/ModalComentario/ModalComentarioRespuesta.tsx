// src/components/modal/ModalComentarioReply.tsx (NUEVO COMPONENTE)
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import {
  Loader2,
  Paperclip,
  Plus,
  Reply,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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

// Asumo que tienes un archivo con las definiciones de tipos
import {
  type Comentario,
  type ComentarioCreate,
  ComentarioFormCreateSchema,
} from "@/validations/solicitudes";
import { usePostComentario } from "../../../_hooks/useComentariosSolicitud";

// Ajusta la ruta

interface ModalComentarioReplyProps {
  finalizado: boolean;
  solicitudId: number;
  parentComment: Comentario;
  isOpen: boolean;
  onClose: () => void;
  // Para cerrar el modal principal de comentarios después de publicar
  setMainModalOpen: (open: boolean) => void;
}

// Función auxiliar para obtener el nombre del usuario
const getUserName = (user: Comentario["usuario"]) => {
  const fullName = (user.first_name || "") + " " + (user.last_name || "");
  return fullName.trim() || user.username;
};

export function ModalComentarioReply({
  finalizado,
  solicitudId,
  parentComment,
  isOpen,
  onClose,
  setMainModalOpen,
}: ModalComentarioReplyProps) {
  const postComentarioMutation = usePostComentario(solicitudId);
  const isLoading = postComentarioMutation.isPending;
  const parentUserName = getUserName(parentComment.usuario);

  // FIX: El formulario de respuesta siempre inicializa 'parent' con un valor definido (el ID)
  const form = useForm<ComentarioCreate>({
    resolver: zodResolver(ComentarioFormCreateSchema),
    defaultValues: {
      texto: "",
      archivos_anexados: [],
      parent: parentComment.id,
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

  const onSubmit = (values: ComentarioCreate) => {
    const formData = new FormData();

    formData.append("solicitud", solicitudId.toString());
    formData.append("texto", values.texto);

    // Se usa el valor inicializado y garantizado (parentComment.id)
    formData.append("parent", values.parent!.toString());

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
        onClose();
        // Asumo que el modal principal debe cerrarse para forzar el refetch de datos
        setMainModalOpen(false);
        toast.success("Respuesta publicada con éxito.");
      },
      onError: (error) => {
        toast.error("Error al publicar la respuesta.");
        console.error(error);
      },
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col p-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Reply className="h-5 w-5 text-primary" />
            Responder a Comentario
          </DialogTitle>
        </DialogHeader>

        {/* Comentario Original de Referencia */}
        <div className="border-l-4 border-blue-200 pl-3 py-2 bg-blue-50/50 rounded-sm mb-4">
          <div className="flex items-center text-sm font-semibold text-gray-800 mb-1">
            <User className="h-3 w-3 mr-1.5" />
            {parentUserName}
          </div>
          <p className="text-xs text-gray-600 line-clamp-2">
            {parentComment.texto}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {format(parseISO(parentComment.fecha_creacion), "dd/MM/yyyy HH:mm")}
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Campo de Texto del Comentario */}
            <FormField
              control={form.control}
              name="texto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Su Respuesta *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={`Escriba su respuesta para ${parentUserName} aquí...`}
                      className="resize-none h-16 text-sm"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Hidden Parent Field (Mantiene el control con el valor del parentComment.id) */}
            <FormField
              control={form.control}
              name="parent"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <Input type="hidden" {...field} value={parentComment.id} />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Archivos Anexados (Simplificado y Opcional) */}
            <div className="space-y-3 pt-2 border-t">
              <div className="flex justify-between items-center">
                <FormLabel className="text-xs flex items-center gap-1 font-medium text-gray-600">
                  <Paperclip className="h-3 w-3" />
                  Adjuntar Archivos (Opcional)
                </FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={() =>
                    appendArchivo({
                      archivo: undefined,
                      descripcion: "",
                    } as any)
                  }
                  className="gap-1.5 h-7 text-xs bg-transparent"
                  disabled={isLoading}
                >
                  <Plus className="h-3 w-3" /> Agregar
                </Button>
              </div>

              {archivoFields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex gap-2 items-start p-2 border rounded-lg bg-gray-50"
                >
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name={`archivos_anexados.${index}.descripcion`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Descripción del anexo"
                              className="h-8 text-xs"
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`archivos_anexados.${index}.archivo`}
                      render={() => (
                        <FormItem>
                          <FormControl>
                            <Input
                              type="file"
                              className="h-8 text-xs file:mr-1 file:py-0.5 file:px-1 file:rounded file:border-0 file:font-normal file:bg-white file:text-gray-700"
                              onChange={(e) => handleFileChange(e, index)}
                              disabled={isLoading}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 shrink-0"
                    onClick={() => removeArchivo(index)}
                    disabled={isLoading}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Botones de Footer */}
            {}
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                // El botón SÓLO depende del campo de texto
                disabled={isLoading || form.watch("texto").trim() === ""}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                    Enviando...
                  </>
                ) : (
                  "Responder"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
