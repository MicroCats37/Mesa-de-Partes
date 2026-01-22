"use client";

import React from "react";
import type { UseFormReturn } from "react-hook-form";
import { MaterialFieldWrapper } from "@/components/general/genericForm/ui/MaterialFieldWrapper";
import type { ExpedienteFormData } from "@/validations/expedientes";

interface Props {
  form: UseFormReturn<ExpedienteFormData>;
}

export const DatosSolicitanteSection = ({ form }: Props) => {
  const {
    register,
    watch,
    formState: { errors },
  } = form;
  const tipoPersona = watch("tipo_persona");

  const getFieldInfo = (
    name: string,
    label: string,
    required: boolean = false,
    className: string = "col-span-12",
  ) => ({
    name,
    type: "text" as const,
    label,
    required,
    hidden: false,
    containerClassName: className,
  });

  const inputClasses =
    "flex w-full bg-transparent text-sm outline-none placeholder:text-transparent";

  return (
    // 1. CORRECCIÓN PRINCIPAL: 'grid-cols-12' para que los col-span funcionen
    // Quitamos 'items-center justify-center' para permitir que se estire al 100%
    <div className="w-full grid grid-cols-12">
      {/* --- SELECTOR DE TIPO DE PERSONA --- */}
      <div className="col-span-12 mb-2">
        <label className="text-xs font-bold uppercase tracking-wider block mb-3 text-muted-foreground">
          Tipo de Solicitante
        </label>
        <div className="flex gap-6">
          {["NATURAL", "JURIDICA", "COLEGIADO"].map((tipo) => (
            <label
              key={tipo}
              className="flex items-center gap-2 cursor-pointer group select-none"
            >
              <input
                type="radio"
                value={tipo}
                {...register("tipo_persona")}
                className="accent-primary w-4 h-4 cursor-pointer"
              />
              <span
                className={`text-sm font-medium transition-colors ${
                  tipoPersona === tipo
                    ? "text-primary font-bold"
                    : "text-muted-foreground"
                }`}
              >
                {tipo === "JURIDICA"
                  ? "Jurídica"
                  : tipo === "NATURAL"
                    ? "Natural"
                    : "Colegiado"}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* ========================================================= */}
      {/* CASO 1: PERSONA NATURAL */}
      {/* ========================================================= */}
      {tipoPersona === "NATURAL" && (
        <>
          <MaterialFieldWrapper
            labelId="dni"
            field={getFieldInfo(
              "dni",
              "DNI",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.dni}
          >
            <input
              {...register("dni")}
              maxLength={8}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>

          <MaterialFieldWrapper
            labelId="nombres"
            field={getFieldInfo(
              "nombres",
              "Nombres",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.nombres}
          >
            <input
              {...register("nombres")}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>

          <MaterialFieldWrapper
            labelId="apellidos"
            field={getFieldInfo(
              "apellidos",
              "Apellidos",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.apellidos}
          >
            <input
              {...register("apellidos")}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>
        </>
      )}

      {/* ========================================================= */}
      {/* CASO 2: PERSONA JURÍDICA */}
      {/* ========================================================= */}
      {tipoPersona === "JURIDICA" && (
        <>
          <MaterialFieldWrapper
            labelId="ruc"
            field={getFieldInfo(
              "ruc",
              "RUC",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.ruc}
          >
            <input
              {...register("ruc")}
              maxLength={11}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>

          <MaterialFieldWrapper
            labelId="razon_social"
            field={getFieldInfo(
              "razon_social",
              "Razón Social",
              false,
              "col-span-12 md:col-span-8 animate-in fade-in",
            )}
            error={errors.razon_social}
          >
            <input
              {...register("razon_social")}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>

          {/* Mini Sección Contacto (Anidada) */}
          {/* IMPORTANTE: Esta sección interna también debe ser grid-cols-12 para alinear sus hijos */}
          <div className="col-span-12 mt-2 pt-4 border-t border-border grid grid-cols-12 gap-6">
            <div className="col-span-12">
              <p className="text-[10px] font-bold text-primary uppercase tracking-wider">
                Datos del Representante / Contacto
              </p>
            </div>

            <MaterialFieldWrapper
              labelId="dni"
              field={getFieldInfo(
                "dni",
                "DNI Rep.",
                false,
                "col-span-12 md:col-span-3",
              )}
              error={errors.dni}
            >
              <input
                {...register("dni")}
                maxLength={8}
                placeholder=" "
                className={inputClasses}
              />
            </MaterialFieldWrapper>

            <MaterialFieldWrapper
              labelId="nombres"
              field={getFieldInfo(
                "nombres",
                "Nombre Completo Rep.",
                false,
                "col-span-12 md:col-span-9",
              )}
              error={errors.nombres}
            >
              <input
                {...register("nombres")}
                placeholder=" "
                className={inputClasses}
              />
            </MaterialFieldWrapper>
          </div>
        </>
      )}

      {/* ========================================================= */}
      {/* CASO 3: COLEGIADO */}
      {/* ========================================================= */}
      {tipoPersona === "COLEGIADO" && (
        <>
          <MaterialFieldWrapper
            labelId="cip"
            field={getFieldInfo(
              "cip",
              "N° CIP",
              false,
              "col-span-12 md:col-span-2 animate-in fade-in",
            )}
            error={errors.cip}
          >
            <input
              {...register("cip")}
              maxLength={6}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>

          <MaterialFieldWrapper
            labelId="nombres"
            field={getFieldInfo(
              "nombres",
              "Nombres",
              false,
              "col-span-12 md:col-span-5 animate-in fade-in",
            )}
            error={errors.nombres}
          >
            <input
              {...register("nombres")}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>

          <MaterialFieldWrapper
            labelId="apellidos"
            field={getFieldInfo(
              "apellidos",
              "Apellidos",
              false,
              "col-span-12 md:col-span-5 animate-in fade-in",
            )}
            error={errors.apellidos}
          >
            <input
              {...register("apellidos")}
              placeholder=" "
              className={inputClasses}
            />
          </MaterialFieldWrapper>
        </>
      )}

      {/* ========================================================= */}
      {/* CAMPOS COMUNES (AL FINAL) */}
      {/* ========================================================= */}

      {/* Usamos Fragment o simplemente los ponemos directos en el grid principal */}
      <MaterialFieldWrapper
        labelId="telefono"
        field={getFieldInfo(
          "telefono",
          "Teléfono / Celular",
          false,
          "col-span-12 md:col-span-6",
        )}
        error={errors.telefono}
      >
        <input
          {...register("telefono")}
          placeholder=" "
          className={inputClasses}
        />
      </MaterialFieldWrapper>

      <MaterialFieldWrapper
        labelId="correo"
        field={getFieldInfo(
          "correo",
          "Correo Electrónico",
          false,
          "col-span-12 md:col-span-6",
        )}
        error={errors.correo}
      >
        <input
          {...register("correo")}
          type="email"
          placeholder=" "
          className={inputClasses}
        />
      </MaterialFieldWrapper>
    </div>
  );
};
