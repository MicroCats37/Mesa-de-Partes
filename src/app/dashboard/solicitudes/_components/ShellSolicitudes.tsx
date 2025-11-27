"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { SolicitudList } from "./SolicitudList";
import { SolicitudModal } from "./SolicitudModal";
import { Solicitud } from "@/validations/solicitudes";

type ViewType = "todas" | "asignadas" | "creadas" | "mi-area";

export function ShellSolicitudes() {
  const [selectedSolicitud, setSelectedSolicitud] = useState<Solicitud | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewType, setViewType] = useState<ViewType>("todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [estadoFilter, setEstadoFilter] = useState<string>("");

  const handleEdit = (solicitud: Solicitud) => {
    setSelectedSolicitud(solicitud);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setSelectedSolicitud(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSolicitud(null);
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">Vista</label>
            <Select
              value={viewType}
              onValueChange={(value) => setViewType(value as ViewType)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona vista" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las Solicitudes</SelectItem>
                <SelectItem value="asignadas">Asignadas a mí</SelectItem>
                <SelectItem value="creadas">Creadas por mí</SelectItem>
                <SelectItem value="mi-area">Mi Área</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">Estado</label>
            <Select value={estadoFilter} onValueChange={setEstadoFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                <SelectItem value="EN_PROCESO">En Proceso</SelectItem>
                <SelectItem value="COMPLETADO">Completado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">Buscar</label>
            <Input
              placeholder="Buscar por ID de expediente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <Button onClick={handleCreateNew} className="md:self-end">
            Nueva Solicitud
          </Button>
        </div>

        <SolicitudList
          viewType={viewType}
          searchQuery={searchQuery}
          estadoFilter={estadoFilter}
          onEdit={handleEdit}
          pageSize={10}
        />
      </div>
      <SolicitudModal
        solicitud={selectedSolicitud}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
