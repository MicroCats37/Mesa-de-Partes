"use client";

import { useController, Control, FieldValues, Path } from "react-hook-form"; // <--- Importaciones clave
import { FileText, Trash2, UploadCloud, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

// Definimos el componente como Genérico <T>
interface SmartFileFieldProps<T extends FieldValues> {
    control: Control<T>;
    name: Path<T>; // Asegura que el nombre sea una clave válida del form
    label?: string;
    description?: string;
    error?: any; // El error puede venir de FieldErrors
}

export const SmartFileField = <T extends FieldValues>({
    control,
    name,
    label = "Archivo Principal",
    description,
    error,
}: SmartFileFieldProps<T>) => {
    const {
        field: { value, onChange, ref },
    } = useController({ name, control });

    // Typescript ahora sabe que 'value' viene del formulario T
    const isExistingUrl = typeof value === "string" && value.length > 0;
    
    function isFile(value: unknown): value is File {
        return typeof File !== "undefined" && typeof value === "object" && value !== null && value instanceof File;
    }

    const isNewFile = isFile(value);

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <Label className={error ? "text-destructive" : ""}>{label}</Label>
                {isExistingUrl && (
                    <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-200">
                        Registrado
                    </Badge>
                )}
                {isNewFile && (
                    <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">
                        Nuevo (Sin guardar)
                    </Badge>
                )}
            </div>

            {/* CASO A: Archivo Existente (URL) */}
            {isExistingUrl && (
                <div className="flex items-center gap-3 p-3 border rounded-md bg-muted/20">
                    <div className="p-2 bg-blue-100 rounded text-blue-600">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate">Archivo actual del sistema</p>
                        <a
                            href={value}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-500 hover:underline flex items-center gap-1"
                        >
                            <Eye className="h-3 w-3" /> Ver documento
                        </a>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        // Forzamos el tipo null porque RHF a veces espera el tipo exacto del schema
                        onClick={() => onChange(null as any)}
                    >
                        Cambiar
                    </Button>
                </div>
            )}

            {/* CASO B: Input de Carga (Nuevo o Vacío) */}
            {!isExistingUrl && (
                <div className="space-y-3">
                    <Input
                        type="file"
                        ref={ref}
                        className="cursor-pointer"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            onChange(file || null);
                        }}
                    />

                    {isNewFile && (
                        <div className="flex items-center justify-between p-2 bg-green-50 text-green-700 rounded border border-green-100 text-sm animate-in fade-in">
                            <span className="flex items-center gap-2 truncate">
                                <UploadCloud className="h-4 w-4" />
                                {value.name}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-green-700 hover:text-red-600 hover:bg-green-100"
                                onClick={() => onChange(null)}
                            >
                                <Trash2 className="h-3 w-3" />
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {description && <p className="text-xs text-muted-foreground">{description}</p>}
            {error && <p className="text-sm font-medium text-destructive">{error.message}</p>}
        </div>
    );
};