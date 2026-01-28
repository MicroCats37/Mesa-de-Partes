"use client";

import React from "react";
import type { UseFormReturn } from "react-hook-form";
import { CardFieldWrapper } from "@/components/general/genericForm/ui/CardFieldWrapper";
import { Input } from "@/components/ui/input";
import type { ExpedienteCreateFormData, ExpedienteUpdateFormData } from "@/validations/expedientes";

// Unión de tipos para soportar Create y Update
type ExpedienteFormData = ExpedienteCreateFormData | ExpedienteUpdateFormData;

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
    <div className="w-full grid grid-cols-12 gap-x-4 gap-y-4">
      {/* --- SELECTOR DE TIPO DE PERSONA --- */}
      <div className="col-span-12">
        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 block mb-3">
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
                className={`text-sm font-medium transition-colors ${tipoPersona === tipo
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
          <CardFieldWrapper
            labelId="dni"
            field={getFieldInfo(
              "dni",
              "DNI",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.dni}
          >
            <Input
              {...register("dni")}
              maxLength={8}
              placeholder="Ingrese DNI"
            />
          </CardFieldWrapper>

          <CardFieldWrapper
            labelId="nombres"
            field={getFieldInfo(
              "nombres",
              "Nombres",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.nombres}
          >
            <Input
              {...register("nombres")}
              placeholder="Ingrese Nombres"
            />
          </CardFieldWrapper>

          <CardFieldWrapper
            labelId="apellidos"
            field={getFieldInfo(
              "apellidos",
              "Apellidos",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.apellidos}
          >
            <Input
              {...register("apellidos")}
              placeholder="Ingrese Apellidos"
            />
          </CardFieldWrapper>
        </>
      )}

      {/* ========================================================= */}
      {/* CASO 2: PERSONA JURÍDICA */}
      {/* ========================================================= */}
      {tipoPersona === "JURIDICA" && (
        <>
          <CardFieldWrapper
            labelId="ruc"
            field={getFieldInfo(
              "ruc",
              "RUC",
              false,
              "col-span-12 md:col-span-4 animate-in fade-in",
            )}
            error={errors.ruc}
          >
            <Input
              {...register("ruc")}
              maxLength={11}
              placeholder="Ingrese RUC"
            />
          </CardFieldWrapper>

          <CardFieldWrapper
            labelId="razon_social"
            field={getFieldInfo(
              "razon_social",
              "Razón Social",
              false,
              "col-span-12 md:col-span-8 animate-in fade-in",
            )}
            error={errors.razon_social}
          >
            <Input
              {...register("razon_social")}
              placeholder="Ingrese Razón Social"
            />
          </CardFieldWrapper>

          {/* Mini Sección Contacto (Anidada) */}
          <div className="col-span-12 mt-2 pt-4 border-t border-border grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <p className="text-xs font-bold text-primary uppercase tracking-wider">
                Datos del Representante / Contacto
              </p>
            </div>

            <CardFieldWrapper
              labelId="dni"
              field={getFieldInfo(
                "dni",
                "DNI Rep.",
                false,
                "col-span-12 md:col-span-3",
              )}
              error={errors.dni}
            >
              <Input
                {...register("dni")}
                maxLength={8}
                placeholder="DNI Representante"
              />
            </CardFieldWrapper>

            <CardFieldWrapper
              labelId="nombres"
              field={getFieldInfo(
                "nombres",
                "Nombre Completo Rep.",
                false,
                "col-span-12 md:col-span-9",
              )}
              error={errors.nombres}
            >
              <Input
                {...register("nombres")}
                placeholder="Nombre del Representante"
              />
            </CardFieldWrapper>
          </div>
        </>
      )}

      {/* ========================================================= */}
      {/* CASO 3: COLEGIADO */}
      {/* ========================================================= */}
      {tipoPersona === "COLEGIADO" && (
        <>
          <CardFieldWrapper
            labelId="cip"
            field={getFieldInfo(
              "cip",
              "N° CIP",
              false,
              "col-span-12 md:col-span-2 animate-in fade-in",
            )}
            error={errors.cip}
          >
            <Input
              {...register("cip")}
              maxLength={6}
              placeholder="N° CIP"
            />
          </CardFieldWrapper>

          <CardFieldWrapper
            labelId="nombres"
            field={getFieldInfo(
              "nombres",
              "Nombres",
              false,
              "col-span-12 md:col-span-5 animate-in fade-in",
            )}
            error={errors.nombres}
          >
            <Input
              {...register("nombres")}
              placeholder="Ingrese Nombres"
            />
          </CardFieldWrapper>

          <CardFieldWrapper
            labelId="apellidos"
            field={getFieldInfo(
              "apellidos",
              "Apellidos",
              false,
              "col-span-12 md:col-span-5 animate-in fade-in",
            )}
            error={errors.apellidos}
          >
            <Input
              {...register("apellidos")}
              placeholder="Ingrese Apellidos"
            />
          </CardFieldWrapper>
        </>
      )}

      {/* ========================================================= */}
      {/* CAMPOS COMUNES (AL FINAL) */}
      {/* ========================================================= */}

      <CardFieldWrapper
        labelId="telefono"
        field={getFieldInfo(
          "telefono",
          "Teléfono / Celular",
          false,
          "col-span-12 md:col-span-6",
        )}
        error={errors.telefono}
      >
        <Input
          {...register("telefono")}
          placeholder="Ingrese Teléfono"
        />
      </CardFieldWrapper>

      <CardFieldWrapper
        labelId="correo"
        field={getFieldInfo(
          "correo",
          "Correo Electrónico",
          false,
          "col-span-12 md:col-span-6",
        )}
        error={errors.correo}
      >
        <Input
          {...register("correo")}
          type="email"
          placeholder="nombre@ejemplo.com"
        />
      </CardFieldWrapper>
    </div>
  );
};
