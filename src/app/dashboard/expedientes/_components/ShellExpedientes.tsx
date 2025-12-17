"use client";

import {
  ArrowUpDown,
  Files,
  FileWarning,
  MapPin,
  Plus,
  Search,
  UserCircle,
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
// Asegúrate de que esta ruta sea correcta según tu estructura
import {
  getDepartamentos,
  getDistritos,
  getProvincias,
} from "@/lib/data/ubigeo";
import type { LoginUserData } from "@/schemas/auth";
import type { Expediente, ExpedienteFormData } from "@/validations/expedientes";
import {
  useCreateExpediente,
  useFetchExpedientes,
  useFetchExpedientesCreados,
  useFetchExpedientesSinSolicitud,
  useUpdateExpediente,
} from "./../_hooks/useExpedientes";
import ExpedientesList from "./ExpedientesList";

import ModalCrearExpediente from "./modal/ModalCrearExpediente";

const EXPEDIENTE_VIEWS = [
  { value: "todos", label: "Todos", icon: Files },
  { value: "mis-expedientes", label: "Mis Expedientes", icon: UserCircle },
  { value: "sin-solicitud", label: "Sin Solicitud", icon: FileWarning },
] as const;

type ViewType = (typeof EXPEDIENTE_VIEWS)[number]["value"];
const ITEMS_PER_PAGE = 10;

export default function ShellExpedientes() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<LoginUserData | undefined>(undefined);

  // --- ESTADO DEL MODAL (Centralizado) ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpediente, setSelectedExpediente] =
    useState<Expediente | null>(null);

  // --- ESTADO DE FILTROS TEMPORALES (UBIGEO) ---
  const [tempFilters, setTempFilters] = useState({
    departamento: searchParams.get("departamento") || undefined,
    provincia: searchParams.get("provincia") || undefined,
    distrito: searchParams.get("distrito") || undefined,
  });

  // Sincronizar filtros temporales si la URL cambia externamente
  useEffect(() => {
    setTempFilters({
      departamento: searchParams.get("departamento") || undefined,
      provincia: searchParams.get("provincia") || undefined,
      distrito: searchParams.get("distrito") || undefined,
    });
  }, [searchParams]);

  // --- PARÁMETROS DE URL ---
  const viewType = (searchParams.get("view") as ViewType) || "todos";
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const ordering = searchParams.get("ordering") || "-fecha_creacion";

  const departamentoUrl = searchParams.get("departamento") || undefined;
  const provinciaUrl = searchParams.get("provincia") || undefined;
  const distritoUrl = searchParams.get("distrito") || undefined;

  // --- DATOS DE UBIGEO (MEMOIZADOS) ---
  const departamentos = useMemo(() => getDepartamentos(), []);

  const provincias = useMemo(
    () =>
      tempFilters.departamento ? getProvincias(tempFilters.departamento) : [],
    [tempFilters.departamento],
  );

  const distritos = useMemo(
    () =>
      tempFilters.departamento && tempFilters.provincia
        ? getDistritos(tempFilters.departamento, tempFilters.provincia)
        : [],
    [tempFilters.departamento, tempFilters.provincia],
  );

  // Obtener usuario
  useEffect(() => {
    getUserCookie()
      .then(setUser)
      .catch(() => {});
  }, []);

  // --- MANEJO DE URL ---
  const updateQueryParams = (
    newParams: Record<string, string | number | undefined>,
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === "all")
        params.delete(key);
      else params.set(key, String(value));
    });
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleApplyFilters = () => {
    updateQueryParams({
      departamento: tempFilters.departamento,
      provincia: tempFilters.provincia,
      distrito: tempFilters.distrito,
      page: 1,
    });
  };

  const handleResetFilters = () => {
    updateQueryParams({
      departamento: undefined,
      provincia: undefined,
      distrito: undefined,
      page: 1,
    });
    setTempFilters({
      departamento: undefined,
      provincia: undefined,
      distrito: undefined,
    });
  };

  // --- FETCH DE DATOS ---
  const hookParams = useMemo(
    () => ({
      limit: ITEMS_PER_PAGE,
      offset: (page - 1) * ITEMS_PER_PAGE,
      search: search || undefined,
      ordering,
      departamento: departamentoUrl,
      provincia: provinciaUrl,
      distrito: distritoUrl,
    }),
    [page, search, ordering, departamentoUrl, provinciaUrl, distritoUrl],
  );

  const { data: todosData, isLoading: loadingTodos } = useFetchExpedientes(
    viewType === "todos" ? hookParams : undefined,
  );
  const { data: creadosData, isLoading: loadingCreados } =
    useFetchExpedientesCreados(
      viewType === "mis-expedientes" ? hookParams : undefined,
    );
  const { data: sinSolicitudData, isLoading: loadingSinSolicitud } =
    useFetchExpedientesSinSolicitud(
      viewType === "sin-solicitud" ? hookParams : undefined,
    );

  const activeData = {
    todos: todosData,
    "mis-expedientes": creadosData,
    "sin-solicitud": sinSolicitudData,
  }[viewType];

  const isLoading = loadingTodos || loadingCreados || loadingSinSolicitud;

  // --- MUTACIONES ---
  const createMutation = useCreateExpediente();
  const updateMutation = useUpdateExpediente();

  // --- HANDLERS DEL MODAL ---
  const handleOpenCreate = () => {
    setSelectedExpediente(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (expediente: Expediente) => {
    setSelectedExpediente(expediente);
    setIsModalOpen(true);
  };

  const handleSaveExpediente = async (data: ExpedienteFormData) => {
    if (selectedExpediente) {
      await updateMutation.mutateAsync({ id: selectedExpediente.id, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* HEADER + BOTÓN CREAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Expedientes</h1>
          <p className="text-muted-foreground mt-1">
            Busca, filtra y gestiona la documentación.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="hidden md:flex gap-2 shadow-lg"
        >
          <Plus className="h-4 w-4" /> Nuevo Expediente
        </Button>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap gap-2 border-b pb-4">
        {EXPEDIENTE_VIEWS.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            variant={viewType === value ? "default" : "outline"}
            onClick={() => updateQueryParams({ view: value, page: 1 })}
            className="flex items-center gap-2"
          >
            <Icon className="h-4 w-4" />
            {label}{" "}
            {viewType === value &&
              activeData?.count !== undefined &&
              `(${activeData.count})`}
          </Button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* SEARCH */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por DNI, Nombres, Asunto o ID..."
            defaultValue={search}
            onKeyDown={(e) =>
              e.key === "Enter" &&
              updateQueryParams({ search: e.currentTarget.value, page: 1 })
            }
          />
        </div>

        <div className="flex gap-2 w-full lg:w-auto">
          {/* ORDENAR */}
          <div className="w-full lg:w-auto">
            <Select
              value={ordering}
              onValueChange={(v) => updateQueryParams({ ordering: v, page: 1 })}
            >
              <SelectTrigger className="w-full lg:w-[180px]">
                <ArrowUpDown className="mr-2 h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Ordenar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="-fecha_creacion">Más recientes</SelectItem>
                <SelectItem value="fecha_creacion">Más antiguos</SelectItem>
                <SelectItem value="id_publico">ID (Asc)</SelectItem>
                <SelectItem value="-id_publico">ID (Desc)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* BOTÓN CREAR (Mobile) */}
          <Button
            onClick={handleOpenCreate}
            size="icon"
            className="md:hidden shrink-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* --- AQUÍ ESTÁ EL MODAL DE FILTROS COMPLETADO --- */}
        <DataTableFilterModal
          title="Filtros de Ubicación"
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        >
          <div className="space-y-4 py-4">
            <Label className="flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Ubicación Geográfica
            </Label>

            {/* 1. DEPARTAMENTO */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                Departamento
              </Label>
              <Select
                value={tempFilters.departamento || "all"}
                onValueChange={(v) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    departamento: v === "all" ? undefined : v,
                    provincia: undefined, // Reset provincia
                    distrito: undefined, // Reset distrito
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {departamentos.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 2. PROVINCIA */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Provincia</Label>
              <Select
                disabled={!tempFilters.departamento} // Deshabilitado si no hay departamento
                value={tempFilters.provincia || "all"}
                onValueChange={(v) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    provincia: v === "all" ? undefined : v,
                    distrito: undefined, // Reset distrito
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      !tempFilters.departamento
                        ? "Seleccione departamento"
                        : "Todas"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {provincias.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 3. DISTRITO */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Distrito</Label>
              <Select
                disabled={!tempFilters.provincia} // Deshabilitado si no hay provincia
                value={tempFilters.distrito || "all"}
                onValueChange={(v) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    distrito: v === "all" ? undefined : v,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      !tempFilters.provincia ? "Seleccione provincia" : "Todos"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {distritos.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </DataTableFilterModal>
      </div>

      {/* LISTADO */}
      {user && (
        <>
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>
              Mostrando {activeData?.results.length || 0} de{" "}
              {activeData?.count || 0} registros
            </span>
          </div>

          <ExpedientesList
            user={user}
            expedientes={activeData?.results || []}
            isLoading={isLoading}
            // Callback para abrir el modal en modo edición
            onEdit={handleOpenEdit}
            currentPage={page}
            totalPages={Math.ceil((activeData?.count || 0) / ITEMS_PER_PAGE)}
            onPageChange={(p) => updateQueryParams({ page: p })}
          />
        </>
      )}

      {/* MODAL CENTRALIZADO (CREAR / EDITAR) */}
      <ModalCrearExpediente
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        expediente={selectedExpediente}
        onSave={handleSaveExpediente}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
