"use client";

import { Plus, Users, X } from "lucide-react";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFetchUsuarios } from "@/services/usuarios";
import { useFetchUsuariosPorArea } from "@/services/usuariosArea";
import { AreaSelect } from "@/components/general/area/AreaSelect";
// 👇 IMPORTAMOS EL NUEVO COMPONENTE


interface SmartCollaboratorsSelectProps {
  name: string;
  label?: string;
  disabled?: boolean;
}

export function SmartCollaboratorsSelect({
  name,
  label = "Usuarios Adjuntados",
  disabled,
}: SmartCollaboratorsSelectProps) {
  const { watch, setValue } = useFormContext();

  // Estado local para filtrar (no se guarda en el form, solo sirve para filtrar la lista)
  const [selectedArea, setSelectedArea] = useState<string>("");

  // Hook de usuarios filtrados por el área seleccionada
  const { data: usuariosArea, isLoading: isLoadingUsuarios } = useFetchUsuariosPorArea(
    selectedArea || null,
  );
  
  // Hook de todos los usuarios (para mostrar nombres en los tags)
  const { data: allUsuarios } = useFetchUsuarios();

  const currentIds: number[] = watch(name) || [];

  const handleAddUser = (userIdStr: string) => {
    const id = Number(userIdStr);
    if (!currentIds.includes(id)) {
      setValue(name, [...currentIds, id], { shouldValidate: true });
    }
  };

  const handleRemoveUser = (idToRemove: number) => {
    setValue(
      name,
      currentIds.filter((id) => id !== idToRemove),
      { shouldValidate: true },
    );
  };

  const getUserName = (id: number) => {
    const user = allUsuarios?.results.find((u) => u.user.id === id);
    if (!user) return `Cargando...`; 
    return `${user.user.first_name} ${user.user.last_name}`;
  };

  return (
    <div className="space-y-3 p-4 border rounded-lg bg-slate-50/50 w-full overflow-hidden">
      <Label className="text-sm font-semibold flex items-center gap-2">
        <Users className="w-4 h-4 text-blue-600 shrink-0" />
        {label}
      </Label>

      {/* TAGS (Usuarios Seleccionados) */}
      <div className="min-h-[40px] p-2 bg-white border rounded-md flex flex-wrap gap-2 w-full">
        {currentIds.length === 0 && (
          <span className="text-xs text-muted-foreground italic p-1">
            Sin usuarios seleccionados
          </span>
        )}
        {currentIds.map((id) => (
          <Badge
            key={id}
            variant="secondary"
            className="pl-2 pr-1 py-1 flex items-center gap-1 max-w-full"
          >
            <span className="truncate text-xs sm:text-sm">
              {getUserName(id)}
            </span>
            <button
              type="button"
              onClick={() => handleRemoveUser(id)}
              disabled={disabled}
              className="hover:bg-destructive hover:text-white rounded-full p-0.5 transition-colors shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>

      {/* CONTROLES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        
        {/* 1. SELECTOR DE ÁREA MODULARIZADO */}
        <AreaSelect
          value={selectedArea}
          onValueChange={setSelectedArea}
          disabled={disabled}
        />

        {/* 2. SELECTOR DE USUARIO */}
        <div className="space-y-1.5 w-full">
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Plus className="w-3 h-3 shrink-0" /> Añadir Usuario
          </label>
          <Select
            value=""
            onValueChange={handleAddUser}
            disabled={disabled || !selectedArea || isLoadingUsuarios}
          >
            <SelectTrigger className="h-9 bg-white w-full">
              <span className="truncate">
                <SelectValue
                  placeholder={
                    !selectedArea
                      ? "Seleccione un área primero"
                      : isLoadingUsuarios
                        ? "Cargando usuarios..."
                        : "Seleccionar colaborador"
                  }
                />
              </span>
            </SelectTrigger>
            <SelectContent>
              {usuariosArea?.results
                .filter((u) => !currentIds.includes(u.user.id))
                .map((u) => (
                  <SelectItem key={u.user.id} value={String(u.user.id)}>
                    {u.user.first_name} {u.user.last_name}
                  </SelectItem>
                ))}
              
              {!isLoadingUsuarios && usuariosArea?.results.length === 0 && (
                <div className="p-2 text-xs text-center text-muted-foreground">
                  No hay usuarios disponibles
                </div>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}