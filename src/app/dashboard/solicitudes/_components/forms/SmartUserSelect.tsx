"use client";

import { UserCheck } from "lucide-react";
import { useState } from "react";
import { Control, Controller, useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// 👇 1. Eliminamos AREAS_CON_SLUG e importamos el componente inteligente
import { useFetchUsuarios as useFetchAllUsuarios } from "@/services/usuarios";
import { useFetchUsuariosPorArea } from "@/services/usuariosArea";
import { AreaSelect } from "@/components/general/area/AreaSelect";

interface SmartUserSelectProps {
  control?: Control<any>;
  name: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  onUserSelect?: (user: any) => void;
}

export function SmartUserSelect({
  control: controlProp,
  name,
  label = "Usuario",
  disabled,
  onUserSelect,
}: SmartUserSelectProps) {
  const formContext = useFormContext();
  const control = controlProp || formContext?.control;

  // 👇 2. Estado: Usamos string vacío "" para indicar "Todas las áreas" (en lugar de "ALL")
  const [selectedArea, setSelectedArea] = useState<string>("");

  const { data: allUsuarios } = useFetchAllUsuarios();
  
  // Si hay área seleccionada, buscamos por área. Si es "", pasamos null.
  const { data: usuariosArea, isLoading: isLoadingArea } =
    useFetchUsuariosPorArea(selectedArea || null);

  // 👇 3. Lógica de filtrado simplificada
  const usuariosDisponibles =
    (selectedArea ? usuariosArea?.results : allUsuarios?.results) || [];

  const handleUserChange = (val: string, onChangeForm: (val: number) => void) => {
    const userId = Number(val);
    
    // A. Actualizamos el form
    onChangeForm(userId);

    // B. Buscamos el objeto para el "Live Preview"
    if (onUserSelect && usuariosDisponibles.length > 0) {
      const itemEncontrado = usuariosDisponibles.find((u: any) => {
        const idActual = u.user?.id || u.id;
        return String(idActual) === String(userId);
      });
      
      if (itemEncontrado) {
        // Fusionamos datos de user y area para consistencia
        const userBase = itemEncontrado.user || itemEncontrado;
        const areaInfo = itemEncontrado.area; 

        const userCompleto = {
            ...userBase,
            area: areaInfo 
        };

        onUserSelect(userCompleto);
      }
    }
  };

  return (
    <div className="space-y-3 p-4 border rounded-lg bg-slate-50/50 w-full max-w-full overflow-hidden">
      <Label className="text-sm font-semibold flex items-center gap-2">
        <UserCheck className="w-4 h-4 text-primary shrink-0" />
        {label}
      </Label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        
        {/* 👇 4. FILTRO DE ÁREA MODULARIZADO */}
        <div className="w-full min-w-0">
            <AreaSelect
                value={selectedArea}
                onValueChange={setSelectedArea}
                disabled={disabled}
                label="Filtrar Área"
                placeholder="Todas las áreas"
            />
        </div>

        {/* SELECTOR DE USUARIO */}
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
                onValueChange={(val) => handleUserChange(val, field.onChange)}
                // Deshabilitamos si está cargando los usuarios del área específica
                disabled={disabled || (!!selectedArea && isLoadingArea)}
              >
                <SelectTrigger className="h-9 bg-white w-full">
                  <span className="truncate block text-left">
                    <SelectValue
                      placeholder={
                        (!!selectedArea && isLoadingArea) 
                            ? "Cargando..." 
                            : "Seleccione usuario"
                      }
                    />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {usuariosDisponibles.map((u: any) => {
                     const userObj = u.user || u;
                     const areaObj = u.area || userObj.area;
                     
                     return (
                      <SelectItem key={userObj.id} value={String(userObj.id)}>
                        {userObj.first_name} {userObj.last_name} ({userObj.username})
                        {areaObj ? ` - ${areaObj.nombre}` : ""}
                      </SelectItem>
                     );
                  })}
                  
                  {/* Feedback si no hay usuarios */}
                  {(!isLoadingArea || !selectedArea) && usuariosDisponibles.length === 0 && (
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