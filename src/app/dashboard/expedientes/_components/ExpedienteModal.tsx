"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import ExpedienteForm from "./ExpedienteForm";
import { Expediente, ExpedienteFormData } from "@/validations/expedientes";

interface ExpedienteModalProps {
  expediente: Expediente | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ExpedienteFormData) => Promise<void>;
  isLoading?: boolean;
}

export default function ExpedienteModal({
  expediente,
  isOpen,
  onClose,
  onSave,
  isLoading = false,
}: ExpedienteModalProps) {
  const handleSave = async (data: ExpedienteFormData) => {
    await onSave(data);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[90%] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {expediente ? "Editar Expediente" : "Nuevo Expediente"}
          </DialogTitle>
        </DialogHeader>

        <ExpedienteForm
          expediente={expediente}
          onSave={handleSave}
          onCancel={onClose}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
