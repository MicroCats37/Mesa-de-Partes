import { FieldValues, useForm } from "react-hook-form";
import { FormField, GenericInput } from "./GenericInputForm";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";

export interface GenericFormProps {
  uiConfig: FormField[]; // Renombrado a uiConfig para claridad
  schema: z.ZodObject<any>; // Acepta el esquema Zod ya definido
  onSubmit: (data: FieldValues) => void;
  title: string;
  description: string;
  initialData?: FieldValues; // Opcional para pre-llenar o usar en Update
}

/**
 * Componente de formulario dinámico que usa una configuración UI y un esquema Zod.
 */
export const GenericForm: React.FC<GenericFormProps> = ({
  uiConfig,
  schema,
  onSubmit,
  title,
  description,
  initialData = {},
}) => {
  // Genera los valores por defecto
  const defaultValues: Record<string, any> = { ...initialData };
  uiConfig.forEach((field) => {
    // Usa el defaultValue de la config si no está en initialData
    if (!(field.name in defaultValues)) {
      // Asegurar que el valor por defecto sea una cadena para los radios/selects
      defaultValues[field.name] =
        field.type === "radio" || field.type === "select"
          ? String(field.defaultValue)
          : field.defaultValue;
    }
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    // Usa el esquema pasado directamente
    resolver: zodResolver(schema),
    defaultValues,
  });

  const [submissionMessage, setSubmissionMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleFormSubmit = async (data: FieldValues) => {
    setSubmissionMessage(null);
    console.log(
      "Datos Brutos del Formulario (antes de tipado estricto):",
      data,
    );

    // Transformar valores de string a su tipo original si Zod no lo hace automáticamente
    // Aunque Zod y RHF manejan la mayoría (number, boolean), esta lógica es un extra de seguridad
    const processedData: Record<string, any> = {};
    for (const key in data) {
      const fieldConfig = uiConfig.find((f) => f.name === key);

      if (fieldConfig?.type === "number") {
        // RHF con { valueAsNumber: true } ya lo convierte, pero aseguramos
        processedData[key] = data[key] === null ? undefined : Number(data[key]);
      } else if (fieldConfig?.type === "checkbox") {
        // RHF ya lo convierte a boolean
        processedData[key] = Boolean(data[key]);
      } else if (
        fieldConfig?.type === "radio" ||
        fieldConfig?.type === "select"
      ) {
        // Si el valor de RHF es una cadena (para radios/selects), intentar convertirlo al tipo original (number/boolean/string)
        const optionValue = fieldConfig.options?.find(
          (opt) => String(opt.value) === String(data[key]),
        )?.value;
        processedData[key] = optionValue ?? data[key];
      } else {
        processedData[key] = data[key];
      }
    }

    console.log(
      "Datos Procesados (Post-Zod y Conversión de Tipo):",
      processedData,
    );

    try {
      await onSubmit(processedData);
      setSubmissionMessage({
        type: "success",
        message:
          "¡Formulario enviado con éxito! Revisa la consola para ver los datos.",
      });
    } catch (e) {
      console.error("Error al enviar:", e);
      setSubmissionMessage({
        type: "error",
        message: "Ocurrió un error al enviar el formulario. Revisa la consola.",
      });
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-8 flex justify-center">
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-2xl space-y-6"
      >
        <header className="border-b pb-4 mb-4">
          <h1 className="text-3xl font-extrabold text-gray-800">{title}</h1>
          <p className="text-gray-500 mt-1">{description}</p>
        </header>

        {submissionMessage && (
          <div
            className={`p-4 rounded-lg font-semibold transition-opacity duration-500 ${submissionMessage.type === "success" ? "bg-green-100 text-green-700 border-green-400" : "bg-red-100 text-red-700 border-red-400"}`}
          >
            {submissionMessage.message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {uiConfig.map((field) => (
            <div
              key={field.name}
              className={
                field.type === "textarea" ||
                field.type === "radio" ||
                field.type === "select"
                  ? "md:col-span-2"
                  : ""
              }
            >
              <GenericInput field={field} register={register} errors={errors} />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 px-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition duration-150 shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {isSubmitting ? (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          ) : (
            <span>Enviar Formulario</span>
          )}
        </button>
      </form>
    </div>
  );
};
