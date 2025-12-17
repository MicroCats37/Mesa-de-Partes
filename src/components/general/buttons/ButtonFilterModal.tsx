// src/components/shared/DataTableFilterModal.tsx
"use client";

import { Filter, RotateCcw } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Props {
  title?: string;
  children: ReactNode; // Aquí irán tus Selects, Inputs, etc.
  onApply: () => void;
  onReset: () => void;
}

export function DataTableFilterModal({
  title = "Filtrar resultados",
  children,
  onApply,
  onReset,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex gap-2 h-10">
          <Filter className="h-4 w-4" />
          Filtros
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {children} {/* Renderiza los filtros específicos de cada sección */}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button
            variant="ghost"
            onClick={() => {
              onReset();
              setOpen(false);
            }}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" /> Limpiar
          </Button>
          <Button
            onClick={() => {
              onApply();
              setOpen(false);
            }}
          >
            Aplicar Filtros
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
