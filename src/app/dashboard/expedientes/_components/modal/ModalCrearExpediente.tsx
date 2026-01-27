"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Expediente, ExpedienteCreateFormData, ExpedienteUpdateFormData } from "@/validations/expedientes";
import ExpedienteForm from "../forms/ExpedienteForm";

interface ExpedienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Al pasar null, el formulario sabe que es modo "Crear"
  expediente?: Expediente | null;
  onSave: (data: ExpedienteCreateFormData | ExpedienteUpdateFormData) => Promise<void>;
  isLoading?: boolean;
}

export default function ModalExpedienteForm({
  isOpen,
  onClose,
  expediente,
  onSave,
  isLoading = false,
}: ExpedienteModalProps) {
  const handleSave = async (data:ExpedienteCreateFormData | ExpedienteUpdateFormData) => {
    try {
      // 1. Esperamos a que la mutación del padre termine
      await onSave(data);
      // 2. Si no hubo error, cerramos el modal
      onClose();
    } catch (error) {
      // Si falla, no cerramos el modal para que el usuario corrija
      console.error("Error", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {expediente
              ? `Editar Expediente ${expediente.id_publico}`
              : "Crear Nuevo Expediente"}
          </DialogTitle>
          <DialogDescription>
            {expediente
              ? "Modifique los datos necesarios del expediente existente."
              : "Complete la información para registrar un nuevo expediente en el sistema."}
          </DialogDescription>
        </DialogHeader>

        {/* Toda la lógica del formulario está centralizada en ExpedienteForm */}
        <ExpedienteForm
          expediente={expediente || null}
          onSave={handleSave}
          onCancel={onClose}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
