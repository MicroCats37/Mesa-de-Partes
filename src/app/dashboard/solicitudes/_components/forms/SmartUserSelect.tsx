"use client";

import { useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { Building2, UserCheck } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useFetchUsuariosPorArea } from "@/services/usuariosArea"; 
import { AREAS_CON_SLUG } from "@/lib/data/areas"; 
import { useFetchUsuarios as useFetchAllUsuarios } from "@/services/usuarios";

interface SmartUserSelectProps {
  name: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function SmartUserSelect({ name, label = "Usuario", disabled }: SmartUserSelectProps) {
  const { control, watch } = useFormContext();
  
  const [selectedArea, setSelectedArea] = useState<string>("ALL");
  
  const { data: allUsuarios } = useFetchAllUsuarios(); 
  const { data: usuariosArea, isLoading: isLoadingArea } = useFetchUsuariosPorArea(
    selectedArea === "ALL" ? null : selectedArea
  );

  const usuariosDisponibles = selectedArea === "ALL" 
    ? allUsuarios?.results 
    : usuariosArea?.results;

  return (
    // Agregamos 'w-full' y 'max-w-full' al contenedor
    <div className="space-y-3 p-4 border rounded-lg bg-slate-50/50 w-full max-w-full overflow-hidden">
      <Label className="text-sm font-semibold flex items-center gap-2">
        <UserCheck className="w-4 h-4 text-primary shrink-0" />
        {label}
      </Label>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {/* 1. FILTRO DE ÁREA */}
        <div className="space-y-1.5 w-full min-w-0">
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Building2 className="w-3 h-3 shrink-0" /> Filtrar Área
          </label>
          <Select 
            value={selectedArea} 
            onValueChange={setSelectedArea}
            disabled={disabled}
          >
            <SelectTrigger className="h-9 bg-white w-full">
              {/* Span truncate vital para evitar desbordes en móvil */}
              <span className="truncate block text-left">
                <SelectValue placeholder="Todas las áreas" />
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL" className="font-semibold">-- Todas --</SelectItem>
              {AREAS_CON_SLUG.map((area) => (
                <SelectItem key={area.slug} value={area.slug}>{area.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 2. SELECTOR DE USUARIO */}
        <div className="space-y-1.5 w-full min-w-0">
          <label className="text-xs font-medium text-muted-foreground">
            Seleccionar Responsable
          </label>
          <Controller
            control={control}
            name={name}
            render={({ field }) => (
              <Select
                value={field.value ? String(field.value) : ""}
                onValueChange={(val) => field.onChange(Number(val))}
                disabled={disabled || isLoadingArea}
              >
                <SelectTrigger className="h-9 bg-white w-full">
                  <span className="truncate block text-left">
                     <SelectValue placeholder={isLoadingArea ? "Cargando..." : "Seleccione usuario"} />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {usuariosDisponibles?.map((u) => (
                    <SelectItem key={u.user.id} value={String(u.user.id)}>
                      {u.user.first_name} {u.user.last_name} ({u.user.username})
                    </SelectItem>
                  ))}
                  {usuariosDisponibles?.length === 0 && (
                    <div className="p-2 text-xs text-center text-muted-foreground">
                      No se encontraron usuarios
                    </div>
                  )}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>
    </div>
  );
}