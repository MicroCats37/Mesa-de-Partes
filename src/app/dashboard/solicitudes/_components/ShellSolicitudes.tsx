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
import { useQueryClient } from "@tanstack/react-query"; // 1. Importar Client para Prefetch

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

// 2. Importamos SOLO el hook dinámico y la función de fetch
import {
  useFetchSolicitudesDinamicas,
  fetchSolicitudesFn,
  SOLICITUDES_QUERY_KEY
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

const ITEMS_PER_PAGE = 10;

export function ShellSolicitudes() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient(); // 3. Instancia del cliente

  const [user, setUser] = useState<LoginUserData | undefined>(undefined);

  // --- ESTADO TEMPORAL FILTROS ---
  const [tempFilters, setTempFilters] = useState({
    estado: searchParams.get("estado") || undefined,
    finalizado: searchParams.get("finalizado") || undefined,
  });

  useEffect(() => {
    setTempFilters({
      estado: searchParams.get("estado") || undefined,
      finalizado: searchParams.get("finalizado") || undefined,
    });
  }, [searchParams]);

  // --- CAPTURA DE PARÁMETROS ---
  const viewType = searchParams.get("view") || "";
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const ordering = searchParams.get("ordering") || "-fecha_creacion";
  const estadoUrl = searchParams.get("estado") || undefined;
  const finalizadoUrl = searchParams.get("finalizado") || undefined;

  useEffect(() => {
    getUserCookie().then(setUser).catch(() => { });
  }, []);

  const updateQueryParams = (newParams: Record<string, string | number | undefined>) => {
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

  const handleApplyFilters = () => {
    updateQueryParams({
      estado: tempFilters.estado,
      finalizado: tempFilters.finalizado,
      page: 1,
    });
  };

  const handleResetFilters = () => {
    updateQueryParams({ estado: undefined, finalizado: undefined, page: 1 });
    setTempFilters({ estado: undefined, finalizado: undefined });
  };

  // --- 4. PARAMS MEMOIZADOS (Crítico para que el caché coincida) ---
  const hookParams = useMemo(
    () => ({
      limit: ITEMS_PER_PAGE,
      offset: (page - 1) * ITEMS_PER_PAGE,
      search: search || undefined,
      estado: estadoUrl,
      finalizado: finalizadoUrl,
      ordering,
    }),
    [page, search, estadoUrl, finalizadoUrl, ordering]
  );

  // --- 5. FETCHING OPTIMIZADO (Solo 1 Hook) ---
  const {
    data: dataResponse,
    isLoading,
    isError
  } = useFetchSolicitudesDinamicas(viewType, hookParams);

  // --- 6. SMART PREFETCH (Magia al pasar el mouse) ---
  const handlePrefetch = (targetView: string | undefined) => {
    const nextView = targetView || "";

    // PARAMETROS CORRECTOS: Forzamos la página 1 (offset 0)
    // porque al hacer click, el botón resetea la página a 1.
    const prefetchParams = {
      ...hookParams,
      offset: 0,
    };

    // Precargamos usando exactamente la MISMA key que usa el hook
    queryClient.prefetchQuery({
      queryKey: [...SOLICITUDES_QUERY_KEY, nextView, prefetchParams],
      queryFn: () => fetchSolicitudesFn(nextView, prefetchParams),
      staleTime: 1000 * 60 * 5, // 5 minutos de validez
    });
  };

  // Simplificamos el acceso a datos (ya no hay dataMap)
  const activeResults = dataResponse?.results || [];
  const totalCount = dataResponse?.count || 0;

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Gestión de Solicitudes</h1>

      {/* TABS DE VISTAS */}
      <div className="mb-6 flex flex-wrap gap-2 border-b pb-4">
        {SOLICITUDES_VIEWS.map(({ value, label, icon: Icon }) => {
          const isActive = (!searchParams.get("view") && value === undefined) ||
            searchParams.get("view") === value;

          return (
            <Button
              key={label}
              variant={isActive ? "default" : "outline"}
              onClick={() => updateQueryParams({ view: value, page: 1 })}
              // AQUÍ ACTIVAMOS EL PREFETCH
              onMouseEnter={() => handlePrefetch(value)}
              className="flex items-center gap-2"
            >
              <Icon className="h-4 w-4" />
              {label}{" "}
              {isActive && totalCount > 0 && `(${totalCount})`}
            </Button>
          );
        })}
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
            </SelectContent>
          </Select>
        </div>

        {/* FILTROS */}
        <DataTableFilterModal
          title="Filtros Avanzados"
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        >
          <div className="space-y-4 py-2">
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
          // Pasamos la data limpia del hook dinámico
          data={activeResults}
          isLoading={isLoading}
          error={isError ? new Error("Error al cargar") : null}
          currentPage={page}
          totalPages={Math.ceil(totalCount / ITEMS_PER_PAGE)}
          totalItems={totalCount}
          pageSize={ITEMS_PER_PAGE}
          onPageChange={(p) => updateQueryParams({ page: p })}
        />
      )}
    </div>
  );
}