"use client";

import { useState, useMemo, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Search,
  Plus,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { ExpedienteCard } from "./ExpedienteCard";
import ExpedienteViewModal from "./ExpedienteViewModal";
import ExpedienteModal from "./ExpedienteModal";
import { toast } from "sonner";
import { Expediente, ExpedienteFormData } from "@/validations/expedientes";
import { useDeleteExpediente } from "../_hooks/useExpedientes";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface ExpedientesListProps {
  expedientes: Expediente[];
  isLoading: boolean;
  onCreateOrUpdate: (
    data: ExpedienteFormData,
    expedienteId?: number,
  ) => Promise<void>;
  isSubmitting: boolean;
}

export default function ExpedientesList({
  expedientes,
  isLoading,
  onCreateOrUpdate,
  isSubmitting,
}: ExpedientesListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedExpediente, setSelectedExpediente] =
    useState<Expediente | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const deleteExpedienteMutation = useDeleteExpediente();

  const filteredExpedientes = useMemo(() => {
    return expedientes.filter(
      (exp) =>
        exp.id_publico.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.asunto.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [expedientes, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredExpedientes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedExpedientes = filteredExpedientes.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleCreate = () => {
    setSelectedExpediente(null);
    setShowModal(true);
  };

  const handleEdit = (expediente: Expediente) => {
    setSelectedExpediente(expediente);
    setShowModal(true);
  };

  const handleView = (expediente: Expediente) => {
    setSelectedExpediente(expediente);
    setShowViewModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Está seguro que desea eliminar este expediente?")) return;

    deleteExpedienteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Expediente eliminado correctamente");
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Error al eliminar el expediente",
        );
      },
    });
  };

  const handleSave = async (data: ExpedienteFormData) => {
    await onCreateOrUpdate(data, selectedExpediente?.id);
    setShowModal(false);
    setSelectedExpediente(null);
  };

  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPage > 3) {
        pages.push("ellipsis");
      }

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push("ellipsis");
      }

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
      {/* Search and Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Buscar por ID, nombre o asunto..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={String(itemsPerPage)}
            onValueChange={(v) => {
              setItemsPerPage(Number(v));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
          </Select>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="w-4 h-4" />
            Nuevo Expediente
          </Button>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground mb-4">
        Mostrando {paginatedExpedientes.length} de {filteredExpedientes.length}{" "}
        expedientes
      </div>

      {/* Cards Grid */}
      {paginatedExpedientes.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-muted-foreground">
            {searchTerm
              ? "No se encontraron expedientes con ese criterio"
              : "No hay expedientes disponibles"}
          </p>
        </Card>
      ) : (
        <div className="flex-col w-full space-y-4">
          {paginatedExpedientes.map((exp) => (
            <ExpedienteCard
              key={exp.id}
              expediente={exp}
              onView={handleView}
              onEdit={handleEdit}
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
                  setCurrentPage((p) => Math.max(1, p - 1));
                }}
                className={
                  currentPage === 1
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
                      setCurrentPage(page);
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
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                }}
                className={
                  currentPage === totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Modals */}
      <ExpedienteModal
        isOpen={showModal}
        expediente={selectedExpediente}
        onSave={handleSave}
        onClose={() => {
          setShowModal(false);
          setSelectedExpediente(null);
        }}
        isLoading={isSubmitting}
      />
      {}
      <ExpedienteViewModal
        isOpen={showViewModal}
        expediente={selectedExpediente}
        onClose={() => {
          setShowViewModal(false);
          setSelectedExpediente(null);
        }}
      />
    </>
  );
}
