"use client";

import {
  Files,
  FileWarning,
  Plus,
  UserCircle,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query"; // 1. Importar Client

import { Button } from "@/components/ui/button";
import { getUserCookie } from "@/lib/auth/utils";
import type { LoginUserData } from "@/schemas/auth";
import type { Expediente } from "@/validations/expedientes";

// Componentes del Modal
import ModalSolicitudForm from "../../solicitudes/_components/ModalCrearSolicitud";
import ModalExpedienteForm from "./modal/ModalCrearExpediente";
import ExpedientesList from "./ExpedientesList";
import { SearchInput } from "@/components/general/search/SearchInput";

// Validaciones
import { SolicitudCreateFormData, SolicitudUpdateFormData } from "@/validations/solicitudes";
import { ExpedienteCreateFormData, ExpedienteUpdateFormData } from "@/validations/expedientes";

// Hooks
import {
  useCreateSolicitud,
  useUpdateSolicitud,
} from "../../solicitudes/_hooks/useSolicitudes";

// 2. IMPORTAMOS SOLO EL NUEVO HOOK DINÁMICO
import {
  useFetchExpedientesDinamicos,
  fetchExpedientesFn,
  EXPEDIENTES_QUERY_KEY,
  useCreateExpediente,
  useUpdateExpediente,
} from "./../_hooks/useExpedientes";

// --- VISTAS ---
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
  const queryClient = useQueryClient(); // 3. Instancia

  const [user, setUser] = useState<LoginUserData | undefined>(undefined);

  // --- ESTADO MODALES ---
  const [isModalExpedienteOpen, setIsModalExpedienteOpen] = useState(false);
  const [isModalSolicitudOpen, setIsModalSolicitudOpen] = useState(false);
  const [selectedExpediente, setSelectedExpediente] = useState<Expediente | null>(null);

  // --- PARAMS URL ---
  // Valor por defecto explícito 'todos'
  const viewType = (searchParams.get("view") as ViewType) || "todos";
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const ordering = searchParams.get("ordering") || "-fecha_creacion";

  useEffect(() => {
    getUserCookie().then(setUser).catch(() => { });
  }, []);

  const updateQueryParams = (newParams: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === "all")
        params.delete(key);
      else params.set(key, String(value));
    });
    router.push(`${pathname}?${params.toString()}`);
  };

  // --- 4. PARAMS MEMOIZADOS ---
  const hookParams = useMemo(
    () => ({
      limit: ITEMS_PER_PAGE,
      offset: (page - 1) * ITEMS_PER_PAGE,
      search: search || undefined,
      ordering,
    }),
    [page, search, ordering],
  );

  // --- 5. FETCHING ÚNICO (OPTIMIZADO) ---
  const { data: dataResponse, isLoading } = useFetchExpedientesDinamicos(viewType, hookParams);

  // Acceso directo a los datos
  const expedientesResults = dataResponse?.results || [];
  const totalCount = dataResponse?.count || 0;

  // --- 6. SMART PREFETCH ---
  const handlePrefetch = (targetView: string) => {
    // PARAMETROS CORRECTOS: Forzamos la página 1 (offset 0)
    const prefetchParams = {
      ...hookParams,
      offset: 0,
    };

    // Usamos la misma lógica que el hook para la Key
    queryClient.prefetchQuery({
      queryKey: [...EXPEDIENTES_QUERY_KEY, targetView, prefetchParams],
      queryFn: () => fetchExpedientesFn(targetView, prefetchParams),
      staleTime: 1000 * 60 * 5,
    });
  };

  // --- MUTACIONES ---
  const ExpedientecreateMutation = useCreateExpediente();
  const ExpedienteupdateMutation = useUpdateExpediente();
  const SolicitudcreateMutation = useCreateSolicitud();
  const SolicitudupdateMutation = useUpdateSolicitud();

  // --- HANDLERS ---
  const handleOpenCreate = () => {
    setSelectedExpediente(null);
    setIsModalExpedienteOpen(true);
  };

  const handleOpenEditExpediente = (expediente: Expediente) => {
    setSelectedExpediente(expediente);
    setIsModalExpedienteOpen(true);
  };

  const handleOpenEditSolicitud = (expediente: Expediente) => {
    setSelectedExpediente(expediente);
    setIsModalSolicitudOpen(true);
  };

  const handleSaveExpediente = async (data: ExpedienteCreateFormData | ExpedienteUpdateFormData) => {
    try {
      if (selectedExpediente) {
        // EDICIÓN
        await ExpedienteupdateMutation.mutateAsync({
          id: selectedExpediente.id,
          data: data as ExpedienteUpdateFormData,
        });
        setIsModalExpedienteOpen(false);
      } else {
        // CREACIÓN + FLUJO ENCADENADO
        const nuevoExpediente = await ExpedientecreateMutation.mutateAsync(data as ExpedienteCreateFormData);
        setIsModalExpedienteOpen(false);
        setSelectedExpediente(nuevoExpediente);

        // Abrir solicitud inmediatamente
        // setTimeout opcional para suavidad visual
        setTimeout(() => setIsModalSolicitudOpen(true), 150);
      }
    } catch (error) {
      console.error("Error al guardar expediente:", error);
    }
  };

  const handleSaveSolicitud = async (data: SolicitudCreateFormData | SolicitudUpdateFormData) => {
    if (selectedExpediente) {
      if (!selectedExpediente.solicitud) {
        await SolicitudcreateMutation.mutateAsync(data as SolicitudCreateFormData);
      } else {
        await SolicitudupdateMutation.mutateAsync({
          id: selectedExpediente.solicitud.id,
          data: data as SolicitudUpdateFormData,
        });
      }
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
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

      {/* TABS DE VISTAS CON PREFETCH */}
      <div className="flex flex-wrap gap-2 border-b pb-4">
        {EXPEDIENTE_VIEWS.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            variant={viewType === value ? "default" : "outline"}
            onClick={() => updateQueryParams({ view: value, page: 1 })}

            // AQUÍ LA MAGIA
            onMouseEnter={() => handlePrefetch(value)}

            className="flex items-center gap-2"
          >
            <Icon className="h-4 w-4" />
            {label}{" "}
            {viewType === value &&
              totalCount > 0 &&
              `(${totalCount})`}
          </Button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <SearchInput
            placeholder="Buscar por DNI, RUC, CIP, Nombres y Apellidos"
            initialValue={search}
            onSearch={(val) => updateQueryParams({ search: val, page: 1 })}
            className="w-full"
          />
        </div>
      </div>

      {/* LISTADO */}
      {user && (
        <>
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>
              Mostrando {expedientesResults.length} de {totalCount} registros
            </span>
          </div>

          <ExpedientesList
            user={user}
            expedientes={expedientesResults}
            isLoading={isLoading}
            onEditExpediente={handleOpenEditExpediente}
            onEditSolicitud={handleOpenEditSolicitud}
            currentPage={page}
            totalPages={Math.ceil(totalCount / ITEMS_PER_PAGE)}
            onPageChange={(p) => updateQueryParams({ page: p })}
          />
        </>
      )}

      {/* MODALES */}
      <ModalSolicitudForm
        currentUser={user!}
        isOpen={isModalSolicitudOpen}
        onClose={() => setIsModalSolicitudOpen(false)}
        solicitud={selectedExpediente?.solicitud}
        expediente={selectedExpediente}
        onSave={handleSaveSolicitud}
        isLoading={SolicitudcreateMutation.isPending || SolicitudupdateMutation.isPending}
      />
      <ModalExpedienteForm
        isOpen={isModalExpedienteOpen}
        onClose={() => setIsModalExpedienteOpen(false)}
        expediente={selectedExpediente}
        onSave={handleSaveExpediente}
        isLoading={ExpedientecreateMutation.isPending || ExpedienteupdateMutation.isPending}
      />
    </div>
  );
}