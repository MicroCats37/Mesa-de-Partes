// src/app/dashboard/solicitudes/SolicitudList.tsx (Refactorizado como Presentational)

"use client";

import { ChevronLeft, ChevronRight, Frown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { LoginUserData } from "@/schemas/auth";
import type {
  Solicitud,
  SolicitudCard as SolicitudCardType,
} from "@/validations/solicitudes";
import { SolicitudCard } from "./SolicitudCard";

/**
 * Interfaz de Props: Recibe el estado final de los datos y los handlers del Shell.
 */
interface SolicitudListProps {
  user: LoginUserData;
  data: SolicitudCardType[];
  isLoading: boolean;
  error: Error | null; // O el tipo de error que maneje tu sistema
  // Props de Paginación
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (newPage: number) => void;
}

export function SolicitudList({
  user,
  data,
  isLoading,
  error,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: SolicitudListProps) {
  const offset = (currentPage - 1) * pageSize;

  // --------------------------------------------------------
  // 1. Estados de Carga, Error y Vacío
  // --------------------------------------------------------
  if (isLoading) {
    return (
      <Card className="p-10 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
        <p className="text-lg font-medium">Cargando solicitudes...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-10 text-center border-destructive bg-destructive/5">
        <Frown className="h-8 w-8 text-destructive mx-auto mb-3" />
        <p className="text-lg font-medium text-destructive">
          Error al cargar las solicitudes.
        </p>
        <p className="text-sm text-destructive/80 mt-1">{error.message}</p>
      </Card>
    );
  }

  if (totalItems === 0) {
    return (
      <Card className="p-10 text-center bg-muted/30">
        <Frown className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
        <p className="text-lg font-medium text-muted-foreground">
          No se encontraron solicitudes.
        </p>
        <p className="text-sm text-muted-foreground/80 mt-1">
          Intente con otros filtros o criterios de búsqueda.
        </p>
      </Card>
    );
  }

  // --------------------------------------------------------
  // 2. Renderizado de la Lista y Paginación
  // --------------------------------------------------------
  return (
    <div className="space-y-4">
      {/* Listado de Solicitudes */}
      <div className="grid grid-cols-1 gap-4">
        {data.map((solicitud) => (
          // SolicitudCard maneja sus propios modales (Actualizar y Comentarios)
          <SolicitudCard user={user} key={solicitud.id} solicitud={solicitud} />
        ))}
      </div>

      {/* Control de Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
          <div className="text-sm text-gray-600">
            Mostrando {offset + 1} a {Math.min(offset + pageSize, totalItems)}{" "}
            de {totalItems} solicitudes
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-1 px-3">
              <span className="text-sm font-medium">{currentPage}</span>
              <span className="text-sm text-gray-500">/</span>
              <span className="text-sm text-gray-500">{totalPages}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
