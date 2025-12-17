"use client";

import {
  ArrowUpDown,
  Building2,
  FilePlus,
  List,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DataTableFilterModal } from "@/components/general/buttons/ButtonFilterModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getUserCookie } from "@/lib/auth/utils";
import { ESTADOS_BASE } from "@/lib/data/solicitud/estados";
import type { LoginUserData } from "@/schemas/auth";
import {
  useFetchSolicitudes,
  useFetchSolicitudesAdjuntadas,
  useFetchSolicitudesAsignadas,
  useFetchSolicitudesCreadas,
  useFetchSolicitudesMiArea,
} from "../_hooks/useSolicitudes";
import { SolicitudList } from "./SolicitudList";

// --- CONFIGURACIÓN DECLARATIVA DE VISTAS ---
const SOLICITUDES_VIEWS = [
  { value: undefined, label: "Todas", icon: List },
  { value: "asignadas", label: "Asignadas a mí", icon: UserCheck },
  { value: "adjuntadas", label: "Adjuntadas a mi", icon: Users },
  { value: "creadas", label: "Creadas por mí", icon: FilePlus },
  { value: "mi-area", label: "Mi Área", icon: Building2 },
] as const;

type ViewType = (typeof SOLICITUDES_VIEWS)[number]["value"];

const ITEMS_PER_PAGE = 10;

export function ShellSolicitudes() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<LoginUserData | undefined>(undefined);

  // --- 1. ESTADO TEMPORAL (Para el Modal) ---
  // Guardamos lo que el usuario selecciona ANTES de dar click en Aplicar
  const [tempFilters, setTempFilters] = useState({
    estado: searchParams.get("estado") || undefined,
    finalizado: searchParams.get("finalizado") || undefined,
  });

  // Sincronizar estado temporal si la URL cambia externamente
  useEffect(() => {
    setTempFilters({
      estado: searchParams.get("estado") || undefined,
      finalizado: searchParams.get("finalizado") || undefined,
    });
  }, [searchParams]);

  // --- 2. CAPTURA DE PARÁMETROS REALES (URL) ---
  const viewType = searchParams.get("view") || "";
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const ordering = searchParams.get("ordering") || "-fecha_creacion";

  // Estos valores vienen directo de la URL para el fetch
  const estadoUrl = searchParams.get("estado") || undefined;
  const finalizadoUrl = searchParams.get("finalizado") || undefined;

  useEffect(() => {
    getUserCookie()
      .then(setUser)
      .catch(() => {});
  }, []);

  // --- 3. GESTIÓN DE URL (Se ejecuta al Aplicar) ---
  const updateQueryParams = (
    newParams: Record<string, string | number | undefined>,
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === "all") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    router.push(`${pathname}?${params.toString()}`);
  };

  // --- 4. ACCIONES DEL MODAL ---
  const handleApplyFilters = () => {
    updateQueryParams({
      estado: tempFilters.estado,
      finalizado: tempFilters.finalizado,
      page: 1, // Resetear página al filtrar
    });
  };

  const handleResetFilters = () => {
    // 1. Limpiar URL
    updateQueryParams({ estado: undefined, finalizado: undefined, page: 1 });
    // 2. Limpiar estado visual del modal
    setTempFilters({ estado: undefined, finalizado: undefined });
  };

  // --- 5. PREPARAR PARAMS PARA HOOKS (Usando URL) ---
  const hookParams = useMemo(
    () => ({
      limit: ITEMS_PER_PAGE,
      offset: (page - 1) * ITEMS_PER_PAGE,
      search: search || undefined,
      estado: estadoUrl, // Usar variable de URL
      finalizado: finalizadoUrl, // Usar variable de URL
      ordering,
    }),
    [page, search, estadoUrl, finalizadoUrl, ordering],
  );

  // --- 6. FETCHING REACTIVO ---
  const { data: allData, isLoading: allLoading } = useFetchSolicitudes(
    viewType === "" ? hookParams : undefined,
  );
  const { data: asignadasData, isLoading: asignadasLoading } =
    useFetchSolicitudesAsignadas(
      viewType === "asignadas" ? hookParams : undefined,
    );
  const { data: creadasData, isLoading: creadasLoading } =
    useFetchSolicitudesCreadas(viewType === "creadas" ? hookParams : undefined);
  const { data: miAreaData, isLoading: miAreaLoading } =
    useFetchSolicitudesMiArea(viewType === "mi-area" ? hookParams : undefined);
  const { data: adjuntadasData, isLoading: adjuntadasLoading } =
    useFetchSolicitudesAdjuntadas(
      viewType === "adjuntadas" ? hookParams : undefined,
    );

  const dataMap: Record<string, { data: any; loading: boolean }> = {
    "": { data: allData, loading: allLoading },
    asignadas: { data: asignadasData, loading: asignadasLoading },
    creadas: { data: creadasData, loading: creadasLoading },
    "mi-area": { data: miAreaData, loading: miAreaLoading },
    adjuntadas: { data: adjuntadasData, loading: adjuntadasLoading },
  };

  const activeData = dataMap[viewType]?.data;
  const isLoading = dataMap[viewType]?.loading || false;

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Gestión de Solicitudes</h1>

      {/* TABS DE VISTAS */}
      <div className="mb-6 flex flex-wrap gap-2 border-b pb-4">
        {SOLICITUDES_VIEWS.map(({ value, label, icon: Icon }) => (
          <Button
            key={label}
            variant={
              (!searchParams.get("view") && value === undefined) ||
              searchParams.get("view") === value
                ? "default"
                : "outline"
            }
            onClick={() => updateQueryParams({ view: value, page: 1 })}
            className="flex items-center gap-2"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Button>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* BUSCADOR */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por ID de expediente... (Enter)"
            defaultValue={search}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                updateQueryParams({ search: e.currentTarget.value, page: 1 });
            }}
          />
        </div>

        {/* ORDENAMIENTO */}
        <div className="w-full md:w-auto">
          <Select
            value={ordering}
            onValueChange={(v) => updateQueryParams({ ordering: v, page: 1 })}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <ArrowUpDown className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="Ordenar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-fecha_creacion">Más recientes</SelectItem>
              <SelectItem value="fecha_creacion">Más antiguos</SelectItem>
              <SelectItem value="expediente__id_publico">ID (Asc)</SelectItem>
              <SelectItem value="-expediente__id_publico">ID (Desc)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* FILTROS (Con lógica Apply/Reset) */}
        <DataTableFilterModal
          title="Filtros Avanzados"
          onApply={handleApplyFilters} // <--- Acción al hacer click en el botón
          onReset={handleResetFilters}
        >
          <div className="space-y-4 py-2">
            {/* SELECT ESTADO (Usa tempFilters) */}
            <div className="space-y-2">
              <Label>Estado del Trámite</Label>
              <Select
                value={tempFilters.estado || "all"}
                onValueChange={(v) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    estado: v === "all" ? undefined : v,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos los estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {Object.entries(ESTADOS_BASE).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* SELECT FINALIZADO (Usa tempFilters) */}
            <div className="space-y-2">
              <Label>¿Está Finalizado?</Label>
              <Select
                value={tempFilters.finalizado || "all"}
                onValueChange={(v) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    finalizado: v === "all" ? undefined : v,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Cualquiera" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Cualquiera</SelectItem>
                  <SelectItem value="true">Sí, finalizado</SelectItem>
                  <SelectItem value="false">En proceso</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </DataTableFilterModal>
      </div>

      {/* LISTADO PRINCIPAL */}
      {user && (
        <SolicitudList
          user={user}
          data={activeData?.results || []}
          isLoading={isLoading}
          error={null}
          currentPage={page}
          totalPages={Math.ceil((activeData?.count || 0) / ITEMS_PER_PAGE)}
          totalItems={activeData?.count || 0}
          pageSize={ITEMS_PER_PAGE}
          onPageChange={(p) => updateQueryParams({ page: p })}
        />
      )}
    </div>
  );
}
