import React, { useState } from "react";
import {
  useForm,
  UseFormRegister,
  FieldErrors,
  FieldValues,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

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
  | "textarea";

// Interfaz para la definición de cada campo en la configuración UI (SIN el zodType)
export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  defaultValue: any;
  options?: { label: string; value: string | number | boolean }[]; // Para radio/select
  placeholder?: string;
  description?: string;
  // La validación Zod se gestiona ahora por la prop 'schema' del GenericForm.
}

// ----------------------------------------------------------------------
// 2. COMPONENTE DE RENDERIZADO DE INPUTS INDIVIDUALES (HELPER)
// ----------------------------------------------------------------------

interface GenericInputProps {
  field: FormField;
  register: UseFormRegister<FieldValues>;
  errors: FieldErrors;
}

/**
 * Componente que renderiza el campo de formulario basado en su tipo.
 */
export const GenericInput: React.FC<GenericInputProps> = ({
  field,
  register,
  errors,
}) => {
  const error = errors[field.name];
  const baseClasses =
    "mt-1 block w-full rounded-lg border shadow-sm transition duration-150 focus:ring-blue-500 focus:border-blue-500";
  const errorClasses = error
    ? "border-red-500 focus:border-red-500 ring-red-100"
    : "border-gray-300";

  const renderInput = () => {
    switch (field.type) {
      case "text":
      case "number":
        return (
          <input
            type={field.type}
            placeholder={field.placeholder}
            className={`p-3 ${baseClasses} ${errorClasses}`}
            {...register(field.name, {
              valueAsNumber: field.type === "number" ? true : false,
            })}
          />
        );
      case "textarea":
        return (
          <textarea
            rows={3}
            placeholder={field.placeholder}
            className={`p-3 ${baseClasses} ${errorClasses}`}
            {...register(field.name)}
          />
        );
      case "checkbox":
        return (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              className="h-5 w-5 rounded text-blue-600 border-gray-300 focus:ring-blue-500"
              {...register(field.name)}
            />
            <span className="text-sm text-gray-600">{field.description}</span>
          </div>
        );
      case "radio":
        if (!field.options) return null;
        return (
          <div className="mt-2 space-y-2">
            {field.options.map((option) => (
              <label
                key={option.value.toString()}
                className="flex items-center space-x-3 cursor-pointer p-2 border border-gray-200 rounded-lg hover:bg-blue-50 transition duration-150"
              >
                <input
                  type="radio"
                  value={option.value.toString()} // RHF necesita strings para radios
                  className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  {...register(field.name)}
                />
                <span className="text-sm font-medium text-gray-700">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        );
      case "select":
        if (!field.options) return null;
        return (
          <select
            className={`p-3 ${baseClasses} ${errorClasses}`}
            {...register(field.name)}
          >
            <option value="">Seleccione una opción</option>
            {field.options.map((option) => (
              <option
                key={option.value.toString()}
                value={option.value.toString()}
              >
                {option.label}
              </option>
            ))}
          </select>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-1">
      <label className="text-sm font-semibold text-gray-700 block">
        {field.label}
      </label>
      {renderInput()}
      {error && (
        <p className="text-xs text-red-600 font-medium mt-1">
          {error.message as string}
        </p>
      )}
      {field.description && field.type !== "checkbox" && (
        <p className="text-xs text-gray-500">{field.description}</p>
      )}
    </div>
  );
};
