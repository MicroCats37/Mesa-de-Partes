"use client";

import { FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { LoginUserData } from "@/schemas/auth";
import type { Expediente } from "@/validations/expedientes";
import { ExpedienteCard } from "./ExpedienteCard";
import ExpedienteViewModal from "./ExpedienteViewModal";

interface ExpedientesListProps {
  user: LoginUserData;
  expedientes: Expediente[];
  isLoading: boolean;

  // Modificado: Ahora solo comunicamos la intención de editar al padre
  onEditExpediente: (expediente: Expediente) => void;
  onEditSolicitud: (expediente: Expediente) => void;

  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function ExpedientesList({
  user,
  expedientes,
  isLoading,
  onEditExpediente, // Nueva prop
  onEditSolicitud,
  currentPage,
  totalPages,
  onPageChange,
}: ExpedientesListProps) {
  // Solo mantenemos el estado local para "Ver Detalle" (Solo lectura)
  // Si quisieras, también podrías subir esto al Shell, pero aquí está bien.
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedExpedienteForView, setSelectedExpedienteForView] =
    useState<Expediente | null>(null);

  const handleView = (expediente: Expediente) => {
    setSelectedExpedienteForView(expediente);
    setShowViewModal(true);
  };

  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("ellipsis");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
    }
    return pages;
  };

  if (isLoading) {
    return (
      <Card className="p-12 text-center">
        <Loader2 className="w-12 h-12 text-primary mx-auto mb-3 animate-spin" />
        <p className="text-muted-foreground">Cargando expedientes...</p>
      </Card>
    );
  }

  return (
    <>
      {expedientes.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-muted-foreground">
            No se encontraron expedientes.
          </p>
          {/* El botón de crear vacío se ha movido al Shell */}
        </Card>
      ) : (
        <div className="flex-col w-full space-y-4">
          {expedientes.map((exp) => (
            <ExpedienteCard
              user={user}
              key={exp.id}
              expediente={exp}
              onView={handleView}
              onEditSolicitud={onEditSolicitud}
              onEditExpediente={onEditExpediente} // Pasamos la función del padre directamente
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination className="mt-6">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage > 1) onPageChange(currentPage - 1);
                }}
                className={
                  currentPage <= 1
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>

            {getPageNumbers().map((page, index) =>
              page === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      onPageChange(page as number);
                    }}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage < totalPages) onPageChange(currentPage + 1);
                }}
                className={
                  currentPage >= totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
      <ExpedienteViewModal
        isOpen={showViewModal}
        expediente={selectedExpedienteForView}
        onClose={() => {
          setShowViewModal(false);
          setSelectedExpedienteForView(null);
        }}
      />
    </>
  );
}
