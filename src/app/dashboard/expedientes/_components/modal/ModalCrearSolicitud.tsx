"use client";

import { useEffect, useMemo, useState } from "react";
import type { FieldValues } from "react-hook-form";
import { useCreateSolicitud } from "@/app/dashboard/solicitudes/_hooks/useSolicitudes";
import { GenericForm } from "@/components/general/genericForm/GenericForm";
import type { FormField } from "@/components/general/genericForm/GenericInput";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NOMBRES_AREAS } from "@/lib/data/areas";
import {
  getEstadoLabel,
  getEstadosVisiblesPorRol,
} from "@/lib/data/solicitud/estados";
import type { LoginUserData } from "@/schemas/auth";
import { useFetchUsuariosPorArea } from "@/services/usuariosArea";
import type { Expediente } from "@/validations/expedientes";
import { SolicitudFormCreateSchema } from "@/validations/solicitudes";

interface SolicitudModalProps {
  user: LoginUserData;
  expediente: Expediente;
  isOpen: boolean;
  onClose: () => void;
}

export function CreateSolicitudModal({
  expediente,
  isOpen,
  onClose,
  user,
}: SolicitudModalProps) {
  const [selectedArea, setSelectedArea] = useState<string>("");

  const { data: usuariosPorAreaData, isLoading: isLoadingUsuariosArea } =
    useFetchUsuariosPorArea(selectedArea || null);
  const createMutation = useCreateSolicitud();

  useEffect(() => {
    if (isOpen) {
      setSelectedArea("");
    }
  }, [isOpen]);

  const uiConfig: FormField[] = useMemo(() => {
    const estadosPermitidos = user ? getEstadosVisiblesPorRol(user.rol) : [];

    const fields: FormField[] = [];

    fields.push({
      name: "expediente",
      label: "Expediente",
      type: "hidden",
      defaultValue: expediente.id,
      hidden: true,
    });

    fields.push({
      name: "_area",
      label: "Área *",
      type: "select",
      defaultValue: "",
      options: NOMBRES_AREAS.map((area) => ({ label: area, value: area })),
      placeholder: "Seleccione un área",
      valueType: "string",
    });

    if (selectedArea) {
      fields.push({
        name: "usuario_asignado",
        label: "Usuario Asignado *",
        type: "select",
        defaultValue: "",
        options:
          usuariosPorAreaData?.results.map((perfil) => ({
            label: perfil.user.username,
            value: perfil.user.id,
          })) || [],
        placeholder: "Seleccione un usuario",
        isLoading: isLoadingUsuariosArea,
        valueType: "number", // Importante: convierte el valor a número
      });
    }

    fields.push({
      name: "estado",
      label: "Estado *",
      type: "select",
      defaultValue: "EN_GESTION_MP",
      options: estadosPermitidos.map((estado) => ({
        label: getEstadoLabel(estado),
        value: estado,
      })),
      placeholder: "Seleccione estado",
      valueType: "string",
    });

    return fields;
  }, [
    user,
    expediente,
    selectedArea,
    usuariosPorAreaData,
    isLoadingUsuariosArea,
  ]);

  const handleFieldChange = (fieldName: string, value: any) => {
    if (fieldName === "_area") {
      setSelectedArea(value);
    }
  };

  const handleSubmit = async (values: FieldValues) => {
    try {
      const submitData = {
        expediente: Number(values.expediente),
        usuario_asignado: Number(values.usuario_asignado), // Ya es número gracias a valueType
        estado: values.estado || "EN_GESTION_MP",
      };

      await createMutation.mutateAsync(submitData);
      onClose();
    } catch (error) {
      console.error("Error al crear solicitud:", error);
      throw error;
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nueva Solicitud - {expediente.id_publico}</DialogTitle>
        </DialogHeader>

        <GenericForm
          uiConfig={uiConfig}
          schema={SolicitudFormCreateSchema}
          onSubmit={handleSubmit}
          initialData={{
            expediente: expediente.id,
            estado: "EN_GESTION_MP",
          }}
          submitButtonText="Crear Solicitud"
          cancelButtonText="Cancelar"
          onCancel={onClose}
          onFieldChange={handleFieldChange}
        />
      </DialogContent>
    </Dialog>
  );
}
