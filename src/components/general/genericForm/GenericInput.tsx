"use client";

import type React from "react";
import type {
  Control,
  FieldErrors,
  FieldValues,
  UseFormRegister,
} from "react-hook-form";
import { Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// ----------------------------------------------------------------------
// 1. TIPOS Y CONFIGURACIÓN DEL FORMULARIO
// ----------------------------------------------------------------------

// Tipos de entrada que el componente sabe renderizar
export type FieldType =
  | "text"
  | "number"
  | "checkbox"
  | "radio"
  | "select"
  | "textarea"
  | "hidden";

// Interfaz para la definición de cada campo en la configuración UI (SIN el zodType)
export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  defaultValue: any;
  options?: { label: string; value: string | number | boolean }[]; // Para radio/select
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  isLoading?: boolean;
  hidden?: boolean;
  valueType?: "string" | "number" | "boolean"; // Para conversión de tipos en selects
}

// ----------------------------------------------------------------------
// 2. COMPONENTE DE RENDERIZADO DE INPUTS INDIVIDUALES (HELPER)
// ----------------------------------------------------------------------

interface GenericInputProps {
  field: FormField;
  register: UseFormRegister<FieldValues>;
  control: Control<FieldValues>;
  errors: FieldErrors;
}

/**
 * Componente que renderiza el campo de formulario basado en su tipo.
 */
export const GenericInput: React.FC<GenericInputProps> = ({
  field,
  register,
  control,
  errors,
}) => {
  const error = errors[field.name];

  if (field.hidden || field.type === "hidden") {
    return (
      <input
        type="hidden"
        {...register(field.name, {
          valueAsNumber: typeof field.defaultValue === "number",
        })}
      />
    );
  }

  const renderInput = () => {
    switch (field.type) {
      case "text":
      case "number":
        return (
          <Input
            type={field.type}
            placeholder={field.placeholder}
            disabled={field.disabled}
            aria-invalid={!!error}
            {...register(field.name, {
              valueAsNumber: field.type === "number" ? true : false,
            })}
          />
        );
      case "textarea":
        return (
          <Textarea
            rows={3}
            placeholder={field.placeholder}
            disabled={field.disabled}
            aria-invalid={!!error}
            {...register(field.name)}
          />
        );
      case "checkbox":
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              disabled={field.disabled}
              aria-invalid={!!error}
              {...register(field.name)}
            />
            {field.description && (
              <span className="text-sm text-muted-foreground">
                {field.description}
              </span>
            )}
          </div>
        );
      case "radio":
        if (!field.options) return null;
        return (
          <RadioGroup disabled={field.disabled} {...register(field.name)}>
            {field.options.map((option) => (
              <div
                key={option.value.toString()}
                className="flex items-center space-x-2"
              >
                <RadioGroupItem
                  value={option.value.toString()}
                  id={`${field.name}-${option.value}`}
                />
                <Label
                  htmlFor={`${field.name}-${option.value}`}
                  className="font-normal cursor-pointer"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );
      case "select":
        if (!field.options) return null;
        return (
          <Controller
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <Select
                disabled={field.disabled || field.isLoading}
                value={controllerField.value?.toString() || ""}
                onValueChange={(value) => {
                  let convertedValue: any = value;

                  if (field.valueType === "number") {
                    convertedValue = Number(value);
                  } else if (field.valueType === "boolean") {
                    convertedValue = value === "true";
                  } else if (
                    !field.valueType &&
                    field.options &&
                    field.options.length > 0
                  ) {
                    // Auto-detect type from first option value
                    const firstOptionValue = field.options[0].value;
                    if (typeof firstOptionValue === "number") {
                      convertedValue = Number(value);
                    } else if (typeof firstOptionValue === "boolean") {
                      convertedValue = value === "true";
                    }
                  }

                  controllerField.onChange(convertedValue);
                }}
              >
                <SelectTrigger aria-invalid={!!error}>
                  <SelectValue
                    placeholder={field.placeholder || "Seleccione una opción"}
                  />
                </SelectTrigger>
                <SelectContent>
                  {field.isLoading ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Cargando opciones...
                    </div>
                  ) : !field.options || field.options.length === 0 ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      No hay opciones disponibles
                    </div>
                  ) : (
                    field.options.map((option) => (
                      <SelectItem
                        key={option.value.toString()}
                        value={option.value.toString()}
                      >
                        {option.label}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-2">
      {!field.hidden && (
        <Label htmlFor={field.name} className="text-sm font-medium">
          {field.label}
        </Label>
      )}
      {renderInput()}
      {error && !field.hidden && (
        <p className="text-sm text-destructive font-medium">
          {error.message as string}
        </p>
      )}
      {field.description && !field.hidden && field.type !== "checkbox" && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}
    </div>
  );
};
