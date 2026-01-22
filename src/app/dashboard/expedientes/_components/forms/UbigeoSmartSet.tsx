"use client";

import { useEffect, useState } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage, // <--- ESTO ES VITAL PARA VER EL ERROR ROJO
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// Asegúrate de importar tus datas
import {
  getDepartamentos,
  getDistritos,
  getProvincias,
} from "@/lib/data/ubigeo";

interface UbigeoSmartSetProps<T extends FieldValues> {
  form: UseFormReturn<T>;
}

export const UbigeoSmartSet = <T extends FieldValues>({
  form,
}: UbigeoSmartSetProps<T>) => {
  const { control, setValue, getValues, watch } = form;

  const [provincias, setProvincias] = useState<string[]>([]);
  const [distritos, setDistritos] = useState<string[]>([]);

  // CASTING MANUAL para asegurar que coincidan con tu Schema Zod
  // Estos deben ser EXACTAMENTE los nombres que tienes en ExpedienteFormDataSchema
  const fieldDept = "departamento" as Path<T>;
  const fieldProv = "provincia" as Path<T>;
  const fieldDist = "distrito" as Path<T>;

  // Observamos cambios para cargar listas
  const departamentoActual = watch(fieldDept);

  // Efecto inicial (Edit Mode)
  useEffect(() => {
    const dept = getValues(fieldDept);
    const prov = getValues(fieldProv);
    if (dept) setProvincias(getProvincias(dept));
    if (dept && prov) setDistritos(getDistritos(dept, prov));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDepartamentoChange = (value: string) => {
    setValue(fieldDept, value as any, { shouldValidate: true }); // shouldValidate limpia el error rojo al seleccionar
    setValue(fieldProv, "" as any);
    setValue(fieldDist, "" as any);
    setProvincias(getProvincias(value));
    setDistritos([]);
  };

  const handleProvinciaChange = (value: string) => {
    setValue(fieldProv, value as any, { shouldValidate: true });
    setValue(fieldDist, "" as any);
    setDistritos(getDistritos(getValues(fieldDept), value));
  };

  const handleDistritoChange = (value: string) => {
    setValue(fieldDist, value as any, { shouldValidate: true });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* DEPARTAMENTO */}
      <FormField
        control={control}
        name={fieldDept}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Departamento</FormLabel>
            <Select
              onValueChange={handleDepartamentoChange}
              value={field.value || ""}
            >
              <FormControl>
                <SelectTrigger
                  className={
                    form.formState.errors[fieldDept] ? "border-red-500" : ""
                  }
                >
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {getDepartamentos().map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />{" "}
            {/* <--- AQUÍ SE MUESTRA "Seleccione un departamento" */}
          </FormItem>
        )}
      />

      {/* PROVINCIA */}
      <FormField
        control={control}
        name={fieldProv}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Provincia</FormLabel>
            <Select
              onValueChange={handleProvinciaChange}
              value={field.value || ""}
              disabled={!provincias.length}
            >
              <FormControl>
                <SelectTrigger
                  className={
                    form.formState.errors[fieldProv] ? "border-red-500" : ""
                  }
                >
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {provincias.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* DISTRITO */}
      <FormField
        control={control}
        name={fieldDist}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Distrito</FormLabel>
            <Select
              onValueChange={handleDistritoChange}
              value={field.value || ""}
              disabled={!distritos.length}
            >
              <FormControl>
                <SelectTrigger
                  className={
                    form.formState.errors[fieldDist] ? "border-red-500" : ""
                  }
                >
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {distritos.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
