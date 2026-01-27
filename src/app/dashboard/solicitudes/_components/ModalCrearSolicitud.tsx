"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LoginUserData } from "@/schemas/auth";
import { formDataToObject } from "../../expedientes/_components/ShellExpedientes";
import SolicitudForm from "./forms/SolicitudForm";
import { SolicitudCreateFormData, SolicitudUpdateFormData } from "@/validations/solicitudes";
import { Solicitud } from "@/validations/expedientes";

interface SolicitudModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: LoginUserData;
  // Puede venir un expediente para crear...
  expediente: { id: string; id_publico: string } | null;
  // ...O una solicitud existente para editar
  solicitud?: any | null;
  onSave: (data: SolicitudUpdateFormData) => Promise<void>;
  isLoading?: boolean;
}

export default function ModalSolicitudForm({
  isOpen,
  onClose,
  expediente,
  currentUser,
  solicitud,
  onSave,
  isLoading = false,
}: SolicitudModalProps) {
  const handleSave = async (formData: SolicitudUpdateFormData) => {
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error("Error", error);
    }
  };

  const isEditing = !!solicitud;
  const title = isEditing
    ? `Editar Solicitud ${solicitud.id_publico || ""}`
    : `Nueva Solicitud - Expediente ${expediente?.id_publico || ""}`;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifique los datos de la solicitud y sus evidencias."
              : "Complete la información para registrar la solicitud."}
          </DialogDescription>
        </DialogHeader>

        <SolicitudForm
          // Pasamos ambos, el form decidirá cuál usar en el adaptador
          currentUser={currentUser}
          solicitud={solicitud}
          expedienteBase={expediente}
          onSave={handleSave}
          onCancel={onClose}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
