"use client";

import { useState } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { FileText, X, Upload, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface FileInfo {
  file: File;
  descripcion: string;
}

interface FileUploadSectionProps {
  setValue: UseFormSetValue<any>;
  watch: UseFormWatch<any>;
  expediente?: any;
}

export function FileUploadSection({
  setValue,
  watch,
  expediente,
}: FileUploadSectionProps) {
  const [showAnexoForm, setShowAnexoForm] = useState(false);
  const [anexoForm, setAnexoForm] = useState({
    file: null as File | null,
    descripcion: "",
  });

  const archivoPrincipal = watch("archivo_principal");
  const archivosAnexados = watch("archivos_anexados") || [];

  const handlePrincipalFileChange = (file: File | null) => {
    if (file && file.type === "application/pdf") {
      setValue("archivo_principal", file);
    }
  };

  const handleAddAnexo = () => {
    if (anexoForm.file && anexoForm.descripcion.trim()) {
      const nuevosAnexos = [
        ...archivosAnexados,
        { archivo_anexo: anexoForm.file, descripcion: anexoForm.descripcion },
      ];
      setValue("archivos_anexados", nuevosAnexos);
      setAnexoForm({ file: null, descripcion: "" });
      setShowAnexoForm(false);
    }
  };

  const handleRemoveAnexo = (index: number) => {
    const nuevosAnexos = archivosAnexados.filter(
      (_: any, i: number) => i !== index,
    );
    setValue("archivos_anexados", nuevosAnexos);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium border-b pb-2">Archivos Adjuntos</h3>

      {/* Archivo Principal */}
      <FormItem>
        <FormLabel>
          Archivo Principal (PDF) <span className="text-red-500">*</span>
        </FormLabel>
        <FormControl>
          <div className="space-y-3">
            <div className="relative">
              <Input
                type="file"
                accept=".pdf"
                onChange={(e) =>
                  handlePrincipalFileChange(e.target.files?.[0] || null)
                }
                className="cursor-pointer"
              />
              <Upload className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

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

      {/* Archivos Anexados */}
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

        {showAnexoForm && (
          <Card className="p-4 space-y-3 mb-4 bg-amber-50 border-amber-200">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Archivo (PDF)
              </label>
              <Input
                type="file"
                accept=".pdf"
                onChange={(e) =>
                  setAnexoForm({
                    ...anexoForm,
                    file: e.target.files?.[0] || null,
                  })
                }
                className="cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Descripción
              </label>
              <Textarea
                placeholder="Describa el contenido del anexo..."
                value={anexoForm.descripcion}
                onChange={(e) =>
                  setAnexoForm({ ...anexoForm, descripcion: e.target.value })
                }
                className="resize-none h-20"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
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
                Agregar Anexo
              </Button>
            </div>
          </Card>
        )}

        {/* Lista de Anexos */}
        {archivosAnexados.length > 0 && (
          <div className="space-y-2">
            {archivosAnexados.map((anexo: any, index: number) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-gray-50 border border-gray-200 rounded-md"
              >
                <FileText className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-700 truncate">
                    {anexo.archivo_anexo?.name || "Anexo"}
                  </p>
                  <p className="text-xs text-gray-600 line-clamp-2 mt-0.5">
                    {anexo.descripcion}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-red-500 hover:bg-red-50"
                  onClick={() => handleRemoveAnexo(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </FormItem>
    </div>
  );
}
