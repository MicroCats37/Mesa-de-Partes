"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { type FieldValues, useForm } from "react-hook-form";
import type z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type FormField, GenericInput } from "./GenericInput";

export interface GenericFormProps {
  activateSubmitButton?: boolean;
  uiConfig: FormField[];
  schema: z.ZodObject<any>;
  onSubmit: (data: FieldValues) => void | Promise<void>;
  title?: string;
  description?: string;
  initialData?: FieldValues;
  submitButtonText?: string;
  cancelButtonText?: string;
  onCancel?: () => void;
  onFieldChange?: (fieldName: string, value: any) => void;
}

/**
 * Componente de formulario dinámico que usa una configuración UI y un esquema Zod.
 */
export const GenericForm: React.FC<GenericFormProps> = ({
  activateSubmitButton = true,
  uiConfig = [],
  schema,
  onSubmit,
  title,
  description,
  initialData = {},
  submitButtonText = "Enviar",
  cancelButtonText = "Cancelar",
  onCancel,
  onFieldChange,
}) => {
  const defaultValues: Record<string, any> = { ...initialData };
  uiConfig.forEach((field) => {
    if (!(field.name in defaultValues)) {
      defaultValues[field.name] =
        field.type === "radio" || field.type === "select"
          ? String(field.defaultValue)
          : field.defaultValue;
    }
  });

  const {
    register,
    handleSubmit,
    watch,
    control, // Agregando control para pasar a GenericInput
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const [submissionMessage, setSubmissionMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (onFieldChange) {
      const subscription = watch((value, { name }) => {
        if (name) {
          console.log(`[v0] Field ${name} changed to:`, value[name]);
          onFieldChange(name, value[name]);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, [watch, onFieldChange]);

  if (!uiConfig) {
    console.error("[v0] uiConfig is undefined in GenericForm");
    return (
      <div className="text-destructive">
        Error: Configuración del formulario no disponible
      </div>
    );
  }

  const handleFormSubmit = async (data: FieldValues) => {
    setSubmissionMessage(null);

    const processedData: Record<string, any> = {};
    for (const key in data) {
      const fieldConfig = uiConfig.find((f) => f.name === key);

      if (fieldConfig?.type === "number") {
        processedData[key] = data[key] === null ? undefined : Number(data[key]);
      } else if (fieldConfig?.type === "checkbox") {
        processedData[key] = Boolean(data[key]);
      } else if (
        fieldConfig?.type === "radio" ||
        fieldConfig?.type === "select"
      ) {
        const optionValue = fieldConfig.options?.find(
          (opt) => String(opt.value) === String(data[key]),
        )?.value;
        processedData[key] = optionValue ?? data[key];
      } else {
        processedData[key] = data[key];
      }
    }

    try {
      await onSubmit(processedData);
      setSubmissionMessage({
        type: "success",
        message: "¡Formulario enviado con éxito!",
      });
    } catch (e) {
      console.error("[v0] Error al enviar:", e);
      setSubmissionMessage({
        type: "error",
        message: "Ocurrió un error al enviar el formulario.",
      });
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      {(title || description) && (
        <CardHeader>
          {title && <CardTitle>{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {submissionMessage && (
            <div
              className={`p-4 rounded-md font-medium text-sm ${
                submissionMessage.type === "success"
                  ? "bg-green-50 text-green-700 border border-green-200 dark:bg-green-950 dark:text-green-400"
                  : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950 dark:text-red-400"
              }`}
            >
              {submissionMessage.message}
            </div>
          )}

          <div className="space-y-4">
            {uiConfig.map((field) => (
              <GenericInput
                key={field.name}
                field={field}
                register={register}
                control={control}
                errors={errors}
              />
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                {cancelButtonText}
              </Button>
            )}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {submitButtonText}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
