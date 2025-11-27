"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Building2 } from "lucide-react";
import {
  useFetchExpedientesPaginated,
  useFetchExpedientesCreadosPaginated,
  useCreateExpediente,
  useUpdateExpediente,
} from "./../_hooks/useExpedientes";
import ExpedientesList from "./ExpedientesList";
import type { ExpedienteFormData } from "@/validations/expedientes";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { toast } from "sonner";

const ITEMS_PER_PAGE = 10;

export default function ShellExpedientes() {
  const [activeTab, setActiveTab] = useState("todos");

  const [todosPagination, setTodosPagination] = useState({
    page: 1,
    offset: 0,
  });
  const [creadosPagination, setCreadosPagination] = useState({
    page: 1,
    offset: 0,
  });

  const { data: todosData, isLoading: isLoadingTodos } =
    useFetchExpedientesPaginated({
      offset: todosPagination.offset,
      limit: ITEMS_PER_PAGE,
    });

  const { data: creadosData, isLoading: isLoadingCreados } =
    useFetchExpedientesCreadosPaginated({
      offset: creadosPagination.offset,
      limit: ITEMS_PER_PAGE,
    });

  // Mutations
  const createMutation = useCreateExpediente();
  const updateMutation = useUpdateExpediente();

  const handleCreateOrUpdate = async (
    data: ExpedienteFormData,
    id?: number,
  ) => {
    try {
      if (id) {
        await updateMutation.mutateAsync({ id, data });
      } else {
        await createMutation.mutateAsync(data);
      }
    } catch (error) {
      console.error("[v0] Error in handleCreateOrUpdate:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error al guardar el expediente";
      toast.error(
        error instanceof Error
          ? error.message
          : "Error al eliminar el expediente",
      );
      throw error;
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleTodosPageChange = (page: number) => {
    setTodosPagination({
      page,
      offset: (page - 1) * ITEMS_PER_PAGE,
    });
  };

  const handleCreadosPageChange = (page: number) => {
    setCreadosPagination({
      page,
      offset: (page - 1) * ITEMS_PER_PAGE,
    });
  };

  const todosTotalPages = todosData?.count
    ? Math.ceil(todosData.count / ITEMS_PER_PAGE)
    : 0;
  const creadosTotalPages = creadosData?.count
    ? Math.ceil(creadosData.count / ITEMS_PER_PAGE)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Gestión de Expedientes
        </h1>
        <p className="text-muted-foreground mt-2">
          Administra y da seguimiento a todos los expedientes
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
          <TabsTrigger value="todos" className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Todos {todosData?.count !== undefined && `(${todosData.count})`}
          </TabsTrigger>
          <TabsTrigger value="creados" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            Mis Expedientes{" "}
            {creadosData?.count !== undefined && `(${creadosData.count})`}
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="todos" className="space-y-4">
            <ExpedientesList
              expedientes={todosData?.results || []}
              isLoading={isLoadingTodos}
              onCreateOrUpdate={handleCreateOrUpdate}
              isSubmitting={isSubmitting}
            />
            {todosTotalPages > 1 && (
              <PaginationControls
                currentPage={todosPagination.page}
                totalPages={todosTotalPages}
                onPageChange={handleTodosPageChange}
              />
            )}
          </TabsContent>

          <TabsContent value="creados" className="space-y-4">
            <ExpedientesList
              expedientes={creadosData?.results || []}
              isLoading={isLoadingCreados}
              onCreateOrUpdate={handleCreateOrUpdate}
              isSubmitting={isSubmitting}
            />
            {creadosTotalPages > 1 && (
              <PaginationControls
                currentPage={creadosPagination.page}
                totalPages={creadosTotalPages}
                onPageChange={handleCreadosPageChange}
              />
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationControlsProps) {
  const getVisiblePages = () => {
    const pages: (number | "ellipsis")[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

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

    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <Pagination className="mt-4">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
            className={
              currentPage <= 1
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            }
          />
        </PaginationItem>

        {visiblePages.map((page, index) =>
          page === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={page}>
              <PaginationLink
                onClick={() => onPageChange(page)}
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
            onClick={() =>
              currentPage < totalPages && onPageChange(currentPage + 1)
            }
            className={
              currentPage >= totalPages
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
