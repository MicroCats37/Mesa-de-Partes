"use client";

import { useState, useMemo } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useFetchSolicitudesPaginated,
  useFetchSolicitudesAsignadasPaginated,
  useFetchSolicitudesCreadasPaginated,
  useFetchSolicitudesMiAreaPaginated,
} from "./../_hooks/useSolicitudes";

import { SolicitudCard } from "./SolicitudCard";
import { Solicitud } from "@/validations/solicitudes";

type ViewType = "todas" | "asignadas" | "creadas" | "mi-area";

interface SolicitudListProps {
  viewType: ViewType;
  searchQuery: string;
  estadoFilter: string;
  onEdit: (solicitud: Solicitud) => void;
  pageSize?: number;
}

export function SolicitudList({
  viewType,
  searchQuery,
  estadoFilter,
  onEdit,
  pageSize = 10,
}: SolicitudListProps) {
  const [page, setPage] = useState(0);
  const offset = page * pageSize;

  const hookParams = { limit: pageSize, offset };
  const {
    data: allData,
    isLoading: allLoading,
    error: allError,
  } = useFetchSolicitudesPaginated(
    viewType === "todas" ? hookParams : undefined,
  );

  const {
    data: asignadasData,
    isLoading: asignadasLoading,
    error: asignadasError,
  } = useFetchSolicitudesAsignadasPaginated(
    viewType === "asignadas" ? hookParams : undefined,
  );
  const {
    data: creadasData,
    isLoading: creadasLoading,
    error: creadasError,
  } = useFetchSolicitudesCreadasPaginated(
    viewType === "creadas" ? hookParams : undefined,
  );

  const {
    data: miAreaData,
    isLoading: miAreaLoading,
    error: miAreaError,
  } = useFetchSolicitudesMiAreaPaginated(
    viewType === "mi-area" ? hookParams : undefined,
  );

  // Map to current data based on view
  const data =
    viewType === "todas"
      ? allData
      : viewType === "asignadas"
        ? asignadasData
        : viewType === "creadas"
          ? creadasData
          : miAreaData;

  const isLoading =
    viewType === "todas"
      ? allLoading
      : viewType === "asignadas"
        ? asignadasLoading
        : viewType === "creadas"
          ? creadasLoading
          : miAreaLoading;

  const error =
    viewType === "todas"
      ? allError
      : viewType === "asignadas"
        ? asignadasError
        : viewType === "creadas"
          ? creadasError
          : miAreaError;

  const filteredResults = useMemo(() => {
    if (!data?.results) return [];

    return data.results.filter((solicitud) => {
      const matchesSearch =
        !searchQuery ||
        solicitud.expediente.id_publico
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesEstado =
        estadoFilter === "" ||
        estadoFilter === "all" ||
        solicitud.estado === estadoFilter;

      return matchesSearch && matchesEstado;
    });
  }, [data?.results, searchQuery, estadoFilter]);

  const totalPages = data ? Math.ceil(data.count / pageSize) : 0;
  const currentPage = page + 1;
  const totalItems = data?.count || 0;

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <p className="text-sm text-red-600">Error al cargar solicitudes</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="animate-pulse space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : !data || filteredResults.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              No hay solicitudes para mostrar
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-2">
            {filteredResults.map((solicitud) => (
              <SolicitudCard
                key={solicitud.id}
                solicitud={solicitud}
                onEdit={() => onEdit(solicitud)}
              />
            ))}
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
            <div className="text-sm text-gray-600">
              Mostrando {offset + 1} a {Math.min(offset + pageSize, totalItems)}{" "}
              de {totalItems} solicitudes
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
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
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1 || totalPages === 0}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
