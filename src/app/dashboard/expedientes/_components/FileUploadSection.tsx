"use client";

import { FileText, Plus, Upload, X, Trash2, Undo2 } from "lucide-react";
import { useState, useEffect } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AnexoUIItem } from "@/validations/anexos";
// Importa los tipos que creamos arriba

interface FileUploadSectionProps {
  setValue: UseFormSetValue<any>;
  watch: UseFormWatch<any>;
  expediente?: any; // Data que viene del backend para editar
}

export function FileUploadSection({
  setValue,
  watch,
  expediente, // O la solicitud si estás editando solicitud
}: FileUploadSectionProps) {
  const [showAnexoForm, setShowAnexoForm] = useState(false);
  
  // Estado local para el formulario de nuevo anexo
  const [anexoForm, setAnexoForm] = useState({
    file: null as File | null,
    descripcion: "",
  });

  // Obtenemos la lista actual del formulario
  // NOTA: 'anexos' ahora guardará objetos tipo AnexoUIItem
  const listaAnexos: AnexoUIItem[] = watch("anexos") || [];
  const archivoPrincipal = watch("archivo_principal");

  // 1. CARGA INICIAL (Hydration)
  // Si estamos editando, convertimos la data del backend al formato UI
  useEffect(() => {
    // Verificamos si hay anexos que vienen del backend (expediente.anexos)
    // y si el formulario aún está vacío.
    const anexosBackend = expediente?.anexos || []; // Ajusta según tu API (puede ser evidencia_anexada)
    
    if (anexosBackend.length > 0 && listaAnexos.length === 0) {
      const anexosIniciales: AnexoUIItem[] = anexosBackend.map((a: any) => ({
        id: a.id,
        descripcion: a.descripcion,
        url: a.archivo_anexo, // URL para descargar
        status: "existing",   // ¡Importante!
        file: null
      }));
      setValue("anexos", anexosIniciales);
    }
  }, [expediente, setValue]); // Ejecutar solo al montar o cambiar expediente

  const handlePrincipalFileChange = (file: File | null) => {
    if (file) setValue("archivo_principal", file);
  };

  // 2. AGREGAR NUEVO (Action: Create)
  const handleAddAnexo = () => {
    if (anexoForm.file && anexoForm.descripcion.trim()) {
      const nuevoItem: AnexoUIItem = {
        id: null,
        file: anexoForm.file,
        descripcion: anexoForm.descripcion,
        status: "new" // Marcamos como nuevo
      };

      setValue("anexos", [...listaAnexos, nuevoItem]);
      
      // Reset form
      setAnexoForm({ file: null, descripcion: "" });
      setShowAnexoForm(false);
    }
  };

  // 3. ELIMINAR (Action: Delete)
  const handleRemoveAnexo = (index: number) => {
    const item = listaAnexos[index];
    const nuevaLista = [...listaAnexos];

    if (item.status === "new") {
      // Si es nuevo (aún no guardado), lo borramos físicamente del array
      nuevaLista.splice(index, 1);
    } else {
      // Si ya existe en BD, hacemos "Soft Delete"
      // Lo marcamos como deleted para que el Backend lo borre
      nuevaLista[index] = { ...item, status: "deleted" };
    }

    setValue("anexos", nuevaLista);
  };

  // Renderizamos solo los que NO están marcados como 'deleted'
  // (A menos que quieras mostrar una lista de "papelera" visualmente)
  const anexosVisibles = listaAnexos.map((item, index) => ({ item, index })).filter(x => x.item.status !== "deleted");

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium border-b pb-2">Archivos Adjuntos</h3>

      {/* --- ARCHIVO PRINCIPAL (Sin cambios mayores) --- */}
      <FormItem>
        <FormLabel>Archivo Principal</FormLabel>
        <FormControl>
          <div className="space-y-3">
            <div className="relative">
              <Input
                type="file"
                onChange={(e) => handlePrincipalFileChange(e.target.files?.[0] || null)}
                className="cursor-pointer"
              />
              <Upload className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Vista previa archivo seleccionado (Nuevo) */}
            {archivoPrincipal && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
                <FileText className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium flex-1 truncate">
                  {archivoPrincipal.name}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {(archivoPrincipal.size / 1024 / 1024).toFixed(2)} MB
                </Badge>
              </div>
            )}

            {/* Enlace al archivo actual en BD (si existe y no hay reemplazo) */}
            {expediente?.archivo_principal && !archivoPrincipal && (
              <div className="text-sm text-muted-foreground flex items-center gap-2 p-2 bg-blue-50 border border-blue-200 rounded">
                <FileText className="h-4 w-4 text-blue-500" />
                <a
                  href={expediente.archivo_principal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Ver archivo actual
                </a>
              </div>
            )}
          </div>
        </FormControl>
        <FormMessage />
      </FormItem>

      {/* --- LISTA DE ANEXOS --- */}
      <FormItem>
        <div className="flex items-center justify-between mb-3">
          <FormLabel>Anexos (Opcional)</FormLabel>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAnexoForm(true)}
            disabled={showAnexoForm}
            className="gap-1"
          >
            <Plus className="h-4 w-4" />
            Agregar Anexo
          </Button>
        </div>

        {/* Formulario para agregar nuevo */}
        {showAnexoForm && (
          <Card className="p-4 space-y-3 mb-4 bg-amber-50 border-amber-200 animate-in fade-in slide-in-from-top-2">
            <div>
              <label className="text-sm font-medium mb-2 block">Archivo</label>
              <Input
                type="file"
                onChange={(e) =>
                  setAnexoForm({ ...anexoForm, file: e.target.files?.[0] || null })
                }
                className="cursor-pointer bg-white"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Descripción</label>
              <Textarea
                placeholder="Describa el contenido..."
                value={anexoForm.descripcion}
                onChange={(e) =>
                  setAnexoForm({ ...anexoForm, descripcion: e.target.value })
                }
                className="resize-none h-20 bg-white"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowAnexoForm(false);
                  setAnexoForm({ file: null, descripcion: "" });
                }}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleAddAnexo}
                disabled={!anexoForm.file || !anexoForm.descripcion.trim()}
              >
                Confirmar
              </Button>
            </div>
          </Card>
        )}

        {/* Listado de items */}
        <div className="space-y-2">
          {anexosVisibles.length === 0 && !showAnexoForm && (
            <p className="text-sm text-gray-400 italic text-center py-2">No hay anexos adjuntos.</p>
          )}

          {anexosVisibles.map(({ item, index }) => (
            <div
              key={index} // Usamos index porque items pueden ser nuevos sin ID
              className={`flex items-start gap-3 p-3 border rounded-md transition-colors ${
                item.status === 'new' ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
              }`}
            >
              <FileText className={`h-4 w-4 mt-0.5 shrink-0 ${item.status === 'new' ? 'text-green-600' : 'text-blue-500'}`} />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm text-gray-700 truncate">
                    {item.file ? item.file.name : `Anexo #${item.id || index + 1}`}
                  </p>
                  {item.status === 'new' && <Badge className="text-[10px] h-4 px-1 bg-green-600">Nuevo</Badge>}
                  {item.status === 'existing' && <Badge variant="outline" className="text-[10px] h-4 px-1">Guardado</Badge>}
                </div>
                
                <p className="text-xs text-gray-600 line-clamp-2 mt-0.5">
                  {item.descripcion}
                </p>
                
                {/* Enlace para ver el archivo existente */}
                {item.url && (
                   <a href={item.url} target="_blank" className="text-xs text-blue-600 hover:underline block mt-1">Ver archivo</a>
                )}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-red-500 hover:bg-red-50 hover:text-red-700"
                onClick={() => handleRemoveAnexo(index)} // Pasamos el índice original
                title="Eliminar anexo"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </FormItem>
    </div>
  );
}