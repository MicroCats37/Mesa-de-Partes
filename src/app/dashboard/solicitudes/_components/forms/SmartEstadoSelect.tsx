"use client";

import { useMemo } from "react";
import { useController, Control } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  getEstadoLabel,
  getEstadosVisiblesPorRol,
} from "@/lib/data/solicitud/estados";
import type { LoginUserData } from "@/schemas/auth";

interface SmartEstadoSelectProps {
  control: Control<any>;
  name: string;
  label?: string;
  disabled?: boolean;
  rol: LoginUserData["rol"];
  // Puede venir del formulario (liveUser) o de la BD (solicitud.usuario_asignado)
  usuarioAsignado?: {
    area?: { nombre: string };
  } | null;
}

export function SmartEstadoSelect({
  control,
  name,
  label,
  disabled,
  rol,
  usuarioAsignado,
}: SmartEstadoSelectProps) {
  const {
    field,
    fieldState: { error },
  } = useController({ name, control });

  // 1. Opciones permitidas para este rol
  const opcionesDisponibles = useMemo(() => {
    return getEstadosVisiblesPorRol(rol).map((e) => ({
      value: e,
      label: getEstadoLabel(e),
    }));
  }, [rol]);

  // 2. Lógica para saber si debemos sobreescribir el texto visualmente
  const isValueInOptions = opcionesDisponibles.some(
    (opt) => opt.value === field.value
  );

  // Sobreescribimos si el valor no está en la lista (estado antiguo/otro rol)
  // O si es el caso especial de "Enviado a Área" para mostrar el nombre del área
  const shouldOverrideText = !isValueInOptions || (field.value === "ENVIADO_A_AREA" && usuarioAsignado?.area?.nombre);

  // 3. Obtener el texto correcto
  const getDisplayText = () => {
    if (!field.value) return "Seleccione un estado";

    if (field.value === "ENVIADO_A_AREA" && usuarioAsignado?.area?.nombre) {
      return `Enviado a ${usuarioAsignado.area.nombre}`;
    }

    return getEstadoLabel(field.value);
  };

  return (
    <div className="space-y-2">
      {label && (
        <Label
          htmlFor={name}
          className={`text-sm font-medium ${error ? "text-destructive" : "text-muted-foreground"
            }`}
        >
          {label}
        </Label>
      )}

      <Select
        disabled={disabled}
        value={field.value || ""}
        onValueChange={field.onChange}
      >
        <SelectTrigger id={name} className={error ? "border-destructive" : ""}>
          {/* SOLUCIÓN AL ERROR DE CONSOLA:
            Envolvemos getDisplayText() en un <span>. 
            Radix UI necesita un elemento React válido, no solo texto plano, 
            cuando se usa como hijo directo que reemplaza el contenido.
          */}
          <SelectValue placeholder="Seleccione estado">
            {shouldOverrideText ? (
              <span>{getDisplayText()}</span>
            ) : undefined}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          {opcionesDisponibles.length > 0 ? (
            opcionesDisponibles.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))
          ) : (
            <div className="p-2 text-xs text-muted-foreground text-center">
              No hay cambios disponibles.
            </div>
          )}
        </SelectContent>
      </Select>

      {/* Helper visual opcional */}
      {!isValueInOptions && field.value && (
        <p className="text-[10px] text-amber-600 font-medium">
          * Estado actual (Solo lectura para tu rol)
        </p>
      )}

      {error && (
        <p className="text-[10px] text-destructive font-medium">
          {error.message}
        </p>
      )}
    </div>
  );
}