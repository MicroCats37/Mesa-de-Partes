"use client";

import type { LucideIcon } from "lucide-react";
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

// =====================================================================
// 1. DEFINICIÓN DE WRAPPERS (Interfaces para Inyección de Estilos)
// =====================================================================

// Para envolver una SECCIÓN completa (Card, Acordeón, Div invisible)
export interface SectionWrapperProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  icon?: LucideIcon;
  className?: string;
}

// Para envolver un INPUT individual (Label + Input + Error)
export interface FieldWrapperProps {
  children: React.ReactNode; // El input ya renderizado
  field: FormField;
  error?: any;
  labelId: string;
}

// Wrapper por defecto: Diseño vertical estándar
export const DefaultFieldWrapper: React.FC<FieldWrapperProps> = ({
  children,
  field,
  error,
  labelId,
}) => {
  return (
    <div className={`space-y-2 ${field.containerClassName || "col-span-12"}`}>
      {!field.hidden && (
        <Label htmlFor={labelId} className="text-sm font-medium">
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      {children}
      {error && !field.hidden && (
        <p className="text-sm text-destructive font-medium">{error.message}</p>
      )}
      {field.description && !field.hidden && field.type !== "checkbox" && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}
    </div>
  );
};

// =====================================================================
// 2. TIPOS DE DATOS
// =====================================================================

export type FieldType =
  | "text"
  | "number"
  | "checkbox"
  | "radio"
  | "select"
  | "textarea"
  | "hidden"
  | "custom";

export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  defaultValue?: any;
  options?: readonly { label: string; value: string | number | boolean }[];
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  isLoading?: boolean;
  hidden?: boolean;
  valueType?: "string" | "number" | "boolean";

  // Propiedades Visuales
  icon?: LucideIcon;
  className?: string; // Clases para el INPUT interno
  containerClassName?: string; // Clases para el GRID contenedor
  required?: boolean;
}

export interface FormSection {
  title: string;
  icon?: LucideIcon;
  description?: string;
  className?: string;
  fields: FormField[];

  // Opcional: Wrapper específico solo para esta sección
  wrapper?: React.ComponentType<SectionWrapperProps>;
}

// =====================================================================
// 3. COMPONENTE GENERIC INPUT
// =====================================================================

interface GenericInputProps {
  field: FormField;
  register: UseFormRegister<FieldValues>;
  control: Control<FieldValues>;
  errors: FieldErrors;
  // Inyección opcional de Wrapper
  FieldWrapper?: React.ComponentType<FieldWrapperProps>;
}

export const GenericInput: React.FC<GenericInputProps> = ({
  field,
  register,
  control,
  errors,
  FieldWrapper = DefaultFieldWrapper, // Fallback al default si no se pasa nada
}) => {
  const error = errors[field.name];
  const labelId = field.name;

  if (field.type === "custom") return null;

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

  // --- Renderizado Interno del Input ---
  const renderInputInternal = () => {
    const withIcon = (element: React.ReactNode) => {
      if (!field.icon) return element;
      return (
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <field.icon className="h-4 w-4" />
          </div>
          {element}
        </div>
      );
    };

    switch (field.type) {
      case "text":
      case "number":
        return withIcon(
          <Input
            id={labelId}
            type={field.type}
            placeholder={field.placeholder}
            disabled={field.disabled}
            aria-invalid={!!error}
            className={`${field.icon ? "pl-10" : ""} ${field.className || ""}`}
            {...register(field.name, {
              valueAsNumber: field.type === "number",
            })}
          />,
        );
      case "textarea":
        return (
          <Textarea
            id={labelId}
            rows={3}
            placeholder={field.placeholder}
            disabled={field.disabled}
            aria-invalid={!!error}
            className={field.className}
            {...register(field.name)}
          />
        );
      case "checkbox":
        return (
          <div className="flex items-center space-x-2 mt-2">
            <Checkbox
              id={labelId}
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
          <RadioGroup
            disabled={field.disabled}
            {...register(field.name)}
            className={field.className}
          >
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
                  // Lógica simple de conversión de tipos
                  if (field.valueType === "number")
                    convertedValue = Number(value);
                  else if (field.valueType === "boolean")
                    convertedValue = value === "true";
                  else if (
                    !field.valueType &&
                    field.options &&
                    field.options.length > 0
                  ) {
                    const firstVal = field.options[0].value;
                    if (typeof firstVal === "number")
                      convertedValue = Number(value);
                    else if (typeof firstVal === "boolean")
                      convertedValue = value === "true";
                  }
                  controllerField.onChange(convertedValue);
                }}
              >
                <SelectTrigger
                  id={labelId}
                  aria-invalid={!!error}
                  className={field.className}
                >
                  <SelectValue
                    placeholder={field.placeholder || "Seleccione una opción"}
                  />
                </SelectTrigger>
                <SelectContent>
                  {field.isLoading ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Cargando...
                    </div>
                  ) : !field.options || field.options.length === 0 ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      No hay opciones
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

  const inputElement = renderInputInternal();
  if (!inputElement) return null;

  // Delegamos el diseño al Wrapper
  return (
    <FieldWrapper field={field} error={error} labelId={labelId}>
      {inputElement}
    </FieldWrapper>
  );
};
