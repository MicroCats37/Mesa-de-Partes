"use client";

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Users, Building2, Plus, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useFetchUsuariosPorArea } from "@/services/usuariosArea";
import { useFetchUsuarios } from "@/services/usuarios"; 
import { AREAS_CON_SLUG } from "@/lib/data/areas";

interface SmartCollaboratorsSelectProps {
  name: string; 
  label?: string;
  disabled?: boolean;
}

export function SmartCollaboratorsSelect({ name, label = "Colaboradores", disabled }: SmartCollaboratorsSelectProps) {
  const { watch, setValue } = useFormContext();
  
  const [selectedArea, setSelectedArea] = useState<string>("");

  const { data: usuariosArea, isLoading } = useFetchUsuariosPorArea(selectedArea || null);
  const { data: allUsuarios } = useFetchUsuarios(); 

  const currentIds: number[] = watch(name) || [];

  const handleAddUser = (userIdStr: string) => {
    const id = Number(userIdStr);
    if (!currentIds.includes(id)) {
      setValue(name, [...currentIds, id], { shouldValidate: true });
    }
  };

  const handleRemoveUser = (idToRemove: number) => {
    setValue(name, currentIds.filter(id => id !== idToRemove), { shouldValidate: true });
  };

  const getUserName = (id: number) => {
    const user = allUsuarios?.results.find(u => u.user.id === id);
    if (!user) return `ID: ${id}`;
    return `${user.user.first_name} ${user.user.last_name}`;
  };

  return (
    // Agregamos 'w-full' y 'overflow-hidden' al contenedor principal para evitar desbordes
    <div className="space-y-3 p-4 border rounded-lg bg-slate-50/50 w-full overflow-hidden">
      <Label className="text-sm font-semibold flex items-center gap-2">
        <Users className="w-4 h-4 text-blue-600 shrink-0" />
        {label}
      </Label>

      {/* 1. TAGS: Agregamos w-full y ajuste de wrap */}
      <div className="min-h-[40px] p-2 bg-white border rounded-md flex flex-wrap gap-2 w-full">
        {currentIds.length === 0 && (
          <span className="text-xs text-muted-foreground italic p-1">Sin colaboradores seleccionados</span>
        )}
        {currentIds.map((id) => (
          <Badge 
            key={id} 
            variant="secondary" 
            // 'max-w-full' asegura que un solo tag no sea mas ancho que la pantalla
            className="pl-2 pr-1 py-1 flex items-center gap-1 max-w-full"
          >
            {/* 'truncate' corta el texto con '...' si es muy largo */}
            <span className="truncate text-xs sm:text-sm">
                {getUserName(id)}
            </span>
            <button
              type="button"
              onClick={() => handleRemoveUser(id)}
              disabled={disabled}
              // 'shrink-0' evita que el botón de cerrar se aplaste
              className="hover:bg-destructive hover:text-white rounded-full p-0.5 transition-colors shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>

      {/* 2. CONTROLES: Grid responsivo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        <div className="space-y-1.5 w-full">
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Building2 className="w-3 h-3 shrink-0" /> Filtrar Área
          </label>
          <Select 
            value={selectedArea} 
            onValueChange={setSelectedArea}
            disabled={disabled}
          >
            {/* 'w-full' en el trigger */}
            <SelectTrigger className="h-9 bg-white w-full">
              <SelectValue placeholder="Seleccione área..." />
            </SelectTrigger>
            <SelectContent>
              {AREAS_CON_SLUG.map((area) => (
                <SelectItem key={area.slug} value={area.slug}>{area.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 w-full">
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
             <Plus className="w-3 h-3 shrink-0" /> Añadir Usuario
          </label>
          <Select
            value="" 
            onValueChange={handleAddUser}
            disabled={disabled || !selectedArea || isLoading}
          >
            <SelectTrigger className="h-9 bg-white w-full">
              {/* Span truncate para el placeholder en móviles muy pequeños */}
              <span className="truncate">
                <SelectValue placeholder={
                    !selectedArea ? "Seleccione un área primero" : 
                    isLoading ? "Cargando..." : "Seleccionar colaborador"
                } />
              </span>
            </SelectTrigger>
            <SelectContent>
              {usuariosArea?.results
                .filter(u => !currentIds.includes(u.user.id)) 
                .map((u) => (
                  <SelectItem key={u.user.id} value={String(u.user.id)}>
                    {u.user.first_name} {u.user.last_name}
                  </SelectItem>
                ))
              }
              {usuariosArea?.results.length === 0 && (
                <div className="p-2 text-xs text-center">No hay usuarios disponibles</div>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}