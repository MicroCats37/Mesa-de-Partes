import { Label } from "@/components/ui/label";
import type { FormField } from "../GenericInput";

interface FieldWrapperProps {
  children: React.ReactNode;
  field: FormField;
  error?: any;
  labelId: string;
}

export const MaterialFieldWrapper = ({
  children,
  field,
  error,
  labelId,
}: FieldWrapperProps) => {
  return (
    <div
      className={`relative pt-5 ${field.containerClassName || "col-span-12"}`}
    >
      <div className="relative group">
        {/* Input Container Styles */}
        {/* Usamos border-primary para que jale el color principal configurado */}
        <div className="[&_input]:border-0 [&_input]:border-b-2 [&_input]:rounded-none [&_input]:px-0 [&_input]:shadow-none [&_input]:border-slate-200 focus-within:[&_input]:border-primary [&_input]:bg-transparent transition-colors">
          {children}
        </div>

        {/* Floating Label */}
        {!field.hidden && (
          <Label
            htmlFor={labelId}
            className={`absolute left-0 -top-3 text-xs font-bold uppercase tracking-wider transition-all 
              ${
                error
                  ? "text-destructive"
                  : "text-muted-foreground group-focus-within:text-primary" /* Usamos text-primary */
              }`}
          >
            {field.label}{" "}
            {field.required && <span className="text-destructive">*</span>}
          </Label>
        )}
      </div>

      {/* Error Message */}
      <div className="h-4 mt-1">
        {error && (
          <p className="text-[10px] text-destructive font-medium animate-in slide-in-from-left-1">
            {error.message}
          </p>
        )}
      </div>
    </div>
  );
};
