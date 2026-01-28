"use client";

import {
  Check,
  ExternalLink,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  type ArrayPath,
  type Control,
  type FieldValues,
  useFieldArray,
} from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// 1. DEFINICIÓN DE TIPOS ESTRICTOS
// ----------------------------------------------------------------------
type ActionType = "create" | "update" | "delete" | "none";

interface AnexoFrontend {
  id?: string | null | number;
  descripcion: string;
  file?: File | null;
  archivo_anexo?: string;
  action: ActionType;
}

interface AnexosManagerProps<T extends FieldValues> {
  control: Control<T>;
  name: ArrayPath<T>;
  label?: string;
}

export const AnexosManager = <T extends FieldValues>({
  control,
  name,
  label = "Anexos Adjuntos",
}: AnexosManagerProps<T>) => {

  // 🔥 FIX 1: Agregamos keyName: "_rhfId".
  // Esto obliga a la librería a guardar su ID interno en '_rhfId' 
  // y dejar tu campo 'id' (el de la BD) intacto.
  const { fields, append, update, remove, replace } = useFieldArray({
    control,
    name,
    keyName: "_rhfId",
  });

  // Estados para AGREGAR
  const [isAdding, setIsAdding] = useState(false);
  const [addDesc, setAddDesc] = useState("");
  const [addFile, setAddFile] = useState<File | null>(null);

  // Estados para EDITAR
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDesc, setEditDesc] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // --------------------------------------------------------
  // 1. AUTO-CORRECCIÓN INICIAL
  // --------------------------------------------------------
  useEffect(() => {
    const rawFields = fields as unknown as AnexoFrontend[];
    const needsFix = rawFields.some((item) => item.id && !item.action);

    if (needsFix) {
      const fixedFields = rawFields.map((item) => ({
        ...item,
        action: item.action || (item.id ? "none" : "create"),
      }));
      // @ts-expect-error
      replace(fixedFields);
    }
  }, [fields, replace]);

  // --------------------------------------------------------
  // 2. FILTRADO Y CASTING
  // --------------------------------------------------------
  const visibleFields = fields
    .map(
      (field, index) =>
        ({ ...field, index }) as unknown as AnexoFrontend & {
          index: number;
          id?: string;
          // 🔥 FIX 2: Definimos que ahora existe _rhfId para usarlo en las keys
          _rhfId: string;
        },
    )
    .filter((f) => f.action !== "delete");

  // --------------------------------------------------------
  // 3. HANDLERS (AGREGAR)
  // --------------------------------------------------------
  const handleAdd = () => {
    if (!addFile || !addDesc.trim()) {
      toast.error("Falta el archivo o la descripción");
      return;
    }
    const newItem = {
      id: null,
      descripcion: addDesc,
      file: addFile,
      action: "create",
    };

    // @ts-expect-error
    append(newItem);

    setAddDesc("");
    setAddFile(null);
    setIsAdding(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --------------------------------------------------------
  // 4. HANDLERS (EDITAR)
  // --------------------------------------------------------
  const startEditing = (index: number, item: AnexoFrontend) => {
    setEditingIndex(index);
    setEditDesc(item.descripcion);
    setEditFile(null);
  };

  const cancelEditing = () => {
    setEditingIndex(null);
    setEditDesc("");
    setEditFile(null);
  };

  const saveEdit = (index: number, originalItem: AnexoFrontend) => {
    if (!editDesc.trim()) {
      toast.error("La descripción es obligatoria");
      return;
    }

    let newAction = originalItem.action;
    if (newAction === "none") newAction = "update";

    const updatedItem = {
      ...originalItem,
      descripcion: editDesc,
      file: editFile || originalItem.file,
      action: newAction,
      // 🔥 FIX 3: Aseguramos explícitamente que el ID se mantenga.
      // Como ahora usamos _rhfId para lo interno, originalItem.id 
      // tiene el valor correcto de la BD (o null si es nuevo).
      id: originalItem.id
    };

    // @ts-expect-error
    update(index, updatedItem);
    cancelEditing();
  };

  // --------------------------------------------------------
  // 5. HANDLERS (ELIMINAR)
  // --------------------------------------------------------
  const handleRemove = (indexReal: number, currentAction: ActionType) => {
    if (currentAction === "create") {
      // Si es nuevo (aún no existe en BD), lo borramos de la memoria
      remove(indexReal);
    } else {
      // Si ya existe en BD, lo marcamos para eliminar
      // @ts-expect-error
      const currentItem = fields[indexReal] as AnexoFrontend;
      // @ts-expect-error
      update(indexReal, { ...currentItem, action: "delete" });
    }
  };

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="flex items-center justify-between pb-2 border-b">
        <Label className="text-base font-semibold text-foreground">
          {label}{" "}
          <span className="text-muted-foreground ml-1 font-normal text-sm">
            ({visibleFields.length})
          </span>
        </Label>
        {!isAdding && !editingIndex && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAdding(true)}
            className="gap-2 h-8"
          >
            <Plus className="h-3 w-3" /> Añadir Documento
          </Button>
        )}
      </div>

      {/* FORMULARIO AGREGAR */}
      {isAdding && (
        <Card className="p-4 border-dashed bg-muted/20 border-muted-foreground/30 animate-in slide-in-from-top-2">
          <div className="grid gap-4">
            <h4 className="text-sm font-semibold text-foreground">
              Nuevo Documento
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Descripción</Label>
                <Input
                  value={addDesc}
                  onChange={(e) => setAddDesc(e.target.value)}
                  placeholder="Descripción del anexo"
                  className="bg-background h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Archivo</Label>
                <Input
                  ref={fileInputRef}
                  type="file"
                  onChange={(e) => setAddFile(e.target.files?.[0] || null)}
                  className="bg-background h-9 cursor-pointer file:cursor-pointer"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsAdding(false)}
              >
                Cancelar
              </Button>
              <Button type="button" size="sm" onClick={handleAdd}>
                Guardar
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* LISTA */}
      <div className="space-y-3">
        {visibleFields.map((item) => {
          // --- MODO EDICIÓN ---
          if (editingIndex === item.index) {
            return (
              <Card
                // 🔥 FIX 4: Usamos _rhfId como key. Esto es VITAL para que React
                // no pierda el estado al reordenar o filtrar.
                key={item._rhfId || `edit-${item.index}`}
                className="p-3 border-amber-200 bg-amber-50/30"
              >
                <div className="grid gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                      Editando
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="h-8 bg-white"
                      placeholder="Descripción"
                    />
                    <div className="flex gap-2 items-center">
                      <Input
                        ref={editFileInputRef}
                        type="file"
                        onChange={(e) =>
                          setEditFile(e.target.files?.[0] || null)
                        }
                        className="h-8 bg-white text-xs file:mr-2 file:py-0 file:px-2"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={cancelEditing}
                      className="h-7 text-xs"
                    >
                      <X className="w-3 h-3 mr-1" /> Cancelar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => saveEdit(item.index, item)}
                      className="h-7 text-xs bg-amber-600 hover:bg-amber-700 text-white"
                    >
                      <Check className="w-3 h-3 mr-1" /> Actualizar
                    </Button>
                  </div>
                </div>
              </Card>
            );
          }

          // --- MODO VISUALIZACIÓN ---
          const realUrl =
            (typeof item.file === "string" ? item.file : null) ||
            item.archivo_anexo;
          const hasUrl = !!realUrl;

          const fileName =
            item.file instanceof File
              ? item.file.name
              : hasUrl
                ? "Documento Adjunto"
                : "Archivo sin nombre";

          return (
            <div
              // 🔥 FIX 4: Aquí también usamos _rhfId como key.
              key={item._rhfId || item.index}
              className="flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-accent/5 transition-all group"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div
                  className={`p-2.5 rounded-lg shrink-0 ${item.action === "create" ? "bg-emerald-100 text-emerald-700" : item.action === "update" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}
                >
                  <Paperclip className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground truncate max-w-[200px]">
                      {item.descripcion}
                    </p>

                    {item.action === "create" && (
                      <Badge
                        variant="outline"
                        className="h-4 px-1 text-[9px] bg-emerald-50 text-emerald-700 border-emerald-200"
                      >
                        Nuevo
                      </Badge>
                    )}
                    {item.action === "update" && (
                      <Badge
                        variant="outline"
                        className="h-4 px-1 text-[9px] bg-amber-50 text-amber-700 border-amber-200"
                      >
                        Editado
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="truncate max-w-[150px]">{fileName}</span>

                    {hasUrl && (
                      <Link
                        href={realUrl as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline font-medium hover:text-primary/80"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="h-3 w-3" />
                        Ver documento
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-amber-600 hover:bg-amber-50"
                  onClick={() => startEditing(item.index, item)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50"
                  onClick={() => handleRemove(item.index, item.action)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};